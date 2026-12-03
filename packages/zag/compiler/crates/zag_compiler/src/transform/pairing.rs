use std::cell::RefCell;
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_ast::AstKind;
use oxc_ast::ast::{
    Argument, ArrowFunctionExpression, BindingPattern, CallExpression, Declaration, Expression,
    ImportDeclarationSpecifier, ImportOrExportKind, JSXAttributeItem, JSXChild, JSXElement,
    JSXElementName, JSXExpression, JSXMemberExpression, JSXMemberExpressionObject,
    ObjectExpression, ObjectPropertyKind, Program, Statement,
};
use oxc_parser::Parser;
use oxc_semantic::{AstNodes, Scoping, SemanticBuilder};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::node::NodeId;
use oxc_syntax::symbol::SymbolId;

use super::shared::{HOOK_MODULE_PREFIX, SharedHooks, fnv1a, resolve_import};
use super::sourcemap::{self, Edit};
use super::{ARK_KIT, HookModule};
use crate::codegen::rewrite::js_string;
use crate::cross_file::{ExportMap, Imported, Origin};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::directives::{arrow_opts_out, function_opts_out};
use crate::machine_loader::MachineLoader;
use crate::manifest::{ManifestEntry, ModuleManifest, ModuleManifests};

const RENDER_PROP: &str = "zag$render";
const API_PROP: &str = "zag$api";
const CHILDREN: &str = "zag$children";
const PAIRED: &str = "zag$paired";

pub(super) struct Pairing<'s, 'a> {
    pub loader: &'s MachineLoader,
    pub manifests: &'s ModuleManifests,
    pub exports: &'s ExportMap<'s>,
    pub program: &'s Program<'a>,
    pub scoping: &'s Scoping,
    pub nodes: &'s AstNodes<'a>,
    pub source: &'a str,
    pub from_dir: &'s Path,
    pub opted_out: bool,
}

type ResolveCache = HashMap<(SymbolId, Vec<String>), Option<Resolved>>;

#[derive(Clone)]
struct Resolved {
    entry: ManifestEntry,
    file: Option<(PathBuf, String)>,
}

struct Tagged<'a> {
    element: &'a JSXElement<'a>,
    resolved: Resolved,
}

struct Reader {
    hook: String,
    span: Span,
    text: String,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum CopyKind {
    Root,
    Part,
}

impl<'s, 'a> Pairing<'s, 'a> {
    pub fn run(
        &self,
        output: &mut SharedHooks<'_>,
        edits: &mut Vec<Edit>,
        diagnostics: &mut Vec<Diagnostic>,
    ) {
        let imports = self.imports();
        if imports.is_empty() {
            return;
        }
        let file_boundary = |specifier: &str| {
            !specifier.starts_with('.')
                && !specifier.starts_with('/')
                && !self.manifests.handles(specifier)
        };
        let files = self.loader.export_map(&file_boundary);
        let cache: RefCell<ResolveCache> = RefCell::default();
        let resolve = |symbol: SymbolId, members: Vec<String>| -> Option<Resolved> {
            let (specifier, imported) = imports.get(&symbol)?;
            cache
                .borrow_mut()
                .entry((symbol, members.clone()))
                .or_insert_with(|| {
                    let names: Vec<&str> = members.iter().map(String::as_str).collect();
                    let entry = self.manifests.resolve(
                        self.loader,
                        self.exports,
                        self.from_dir,
                        specifier,
                        imported,
                        &names,
                    )?;
                    let file = files
                        .import(self.from_dir, specifier, imported)
                        .and_then(|origin| {
                            names
                                .iter()
                                .try_fold(origin, |origin, name| files.member(&origin, name))
                        })
                        .and_then(|origin| match origin {
                            Origin::Local { path, local } => Some((path, local)),
                            _ => None,
                        });
                    Some(Resolved { entry, file })
                })
                .clone()
        };

        let mut tagged: HashMap<NodeId, Tagged<'a>> = HashMap::new();
        for node in self.nodes.iter() {
            let AstKind::JSXElement(element) = node.kind() else {
                continue;
            };
            let Some((symbol, members)) = self.tag(&element.opening_element.name) else {
                continue;
            };
            if let Some(resolved) = resolve(symbol, members) {
                tagged.insert(node.id(), Tagged { element, resolved });
            }
        }
        if tagged.is_empty() {
            return;
        }
        let readers = self.readers(&imports, &resolve);

        let mut parts: HashMap<NodeId, Vec<NodeId>> = HashMap::new();
        for (&id, tag) in &tagged {
            let ModuleManifest::Part {
                context_hook,
                args_from,
                known_incompatible: None,
                ..
            } = &tag.resolved.entry.entry
            else {
                continue;
            };
            let spread = tag
                .element
                .opening_element
                .attributes
                .iter()
                .any(|attribute| matches!(attribute, JSXAttributeItem::SpreadAttribute(_)));
            if !args_from.is_empty() || spread || tag.resolved.file.is_none() {
                continue;
            }
            if let Some(root) = self.nearest_root(id, context_hook, &tagged) {
                parts.entry(root).or_default().push(id);
            }
        }

        let mut roots: Vec<(NodeId, Vec<NodeId>)> = parts.into_iter().collect();
        roots.sort_by_key(|(root, _)| tagged[root].element.span.start);
        let mut copies: HashMap<String, Option<String>> = HashMap::new();
        for (root, mut members) in roots {
            let tag = &tagged[&root];
            let ModuleManifest::Root {
                context_hook,
                known_incompatible: None,
                ..
            } = &tag.resolved.entry.entry
            else {
                continue;
            };
            let Some(closing) = &tag.element.closing_element else {
                continue;
            };
            let name = self.text(tag.element.opening_element.name.span());
            if self.opted_out || self.function_opted_out(root) {
                diagnostics.push(Diagnostic::new(
                    DiagnosticCode::OptedOut,
                    format!(
                        "{} <{name}> pairing skipped: \"use no zag\" opts it out",
                        tag.resolved.entry.module
                    ),
                    tag.element.opening_element.span,
                ));
                continue;
            }
            let escapes: Vec<&Reader> = readers
                .iter()
                .filter(|reader| {
                    reader.hook == *context_hook
                        && (!reader.text.starts_with('<')
                            || contains(tag.element.span, reader.span))
                })
                .collect();
            if !escapes.is_empty() {
                for reader in escapes {
                    diagnostics.push(Diagnostic::new(
                        DiagnosticCode::ContextEscape,
                        format!(
                            "{}: the context of <{name}> is read by {}, so it escapes and its parts keep reading context",
                            tag.resolved.entry.module, reader.text
                        ),
                        reader.span,
                    ));
                }
                continue;
            }
            let Some(root_local) =
                self.copy(output, &mut copies, tag, CopyKind::Root, context_hook)
            else {
                continue;
            };
            members.sort_by_key(|part| tagged[part].element.span.start);
            let mut part_edits = Vec::new();
            for part in members {
                let part_tag = &tagged[&part];
                if let Some(local) =
                    self.copy(output, &mut copies, part_tag, CopyKind::Part, context_hook)
                {
                    part_edits.push((part_tag.element, local));
                }
            }
            if part_edits.is_empty() {
                continue;
            }
            let param = output.fresh(&api_name(context_hook));
            edits.extend(self.root_edits(tag.element, closing.span, &root_local, &param));
            for (element, local) in part_edits {
                edits.push(Edit {
                    span: element.opening_element.name.span(),
                    text: format!("{local} {API_PROP}={{{param}}}"),
                });
                if let Some(closing) = &element.closing_element {
                    edits.push(Edit {
                        span: closing.name.span(),
                        text: local,
                    });
                }
            }
        }
    }

    fn imports(&self) -> HashMap<SymbolId, (String, Imported)> {
        let mut imports = HashMap::new();
        for statement in &self.program.body {
            let Statement::ImportDeclaration(declaration) = statement else {
                continue;
            };
            let source = declaration.source.value.as_str();
            if declaration.import_kind != ImportOrExportKind::Value
                || declaration.phase.is_some()
                || !(self.manifests.handles(source) || source.starts_with('.'))
            {
                continue;
            }
            for specifier in declaration.specifiers.iter().flatten() {
                let imported = match specifier {
                    ImportDeclarationSpecifier::ImportSpecifier(named) => {
                        if named.import_kind != ImportOrExportKind::Value {
                            continue;
                        }
                        Imported::Name(named.imported.name().to_string())
                    }
                    ImportDeclarationSpecifier::ImportDefaultSpecifier(_) => {
                        Imported::Name("default".to_string())
                    }
                    ImportDeclarationSpecifier::ImportNamespaceSpecifier(_) => Imported::Namespace,
                };
                imports.insert(
                    specifier.local().symbol_id(),
                    (source.to_string(), imported),
                );
            }
        }
        imports
    }

    fn tag(&self, name: &JSXElementName<'_>) -> Option<(SymbolId, Vec<String>)> {
        match name {
            JSXElementName::IdentifierReference(id) => Some((
                self.scoping.get_reference(id.reference_id()).symbol_id()?,
                Vec::new(),
            )),
            JSXElementName::MemberExpression(member) => self.member_tag(member),
            _ => None,
        }
    }

    fn member_tag(&self, member: &JSXMemberExpression<'_>) -> Option<(SymbolId, Vec<String>)> {
        let (symbol, mut members) = match &member.object {
            JSXMemberExpressionObject::IdentifierReference(id) => (
                self.scoping.get_reference(id.reference_id()).symbol_id()?,
                Vec::new(),
            ),
            JSXMemberExpressionObject::MemberExpression(inner) => self.member_tag(inner)?,
            JSXMemberExpressionObject::ThisExpression(_) => return None,
        };
        members.push(member.property.name.to_string());
        Some((symbol, members))
    }

    fn readers(
        &self,
        imports: &HashMap<SymbolId, (String, Imported)>,
        resolve: &dyn Fn(SymbolId, Vec<String>) -> Option<Resolved>,
    ) -> Vec<Reader> {
        let mut readers = Vec::new();
        for &symbol in imports.keys() {
            for reference in self.scoping.get_resolved_references(symbol) {
                let mut node = reference.node_id();
                let mut members = Vec::new();
                let mut jsx = false;
                loop {
                    let span = self.nodes.kind(node).span();
                    match self.nodes.parent_kind(node) {
                        AstKind::StaticMemberExpression(member) if member.object.span() == span => {
                            members.push(member.property.name.to_string());
                            node = self.nodes.parent_id(node);
                        }
                        AstKind::JSXMemberExpression(member) => {
                            members.push(member.property.name.to_string());
                            node = self.nodes.parent_id(node);
                        }
                        AstKind::JSXOpeningElement(_) | AstKind::JSXClosingElement(_) => {
                            jsx = true;
                            break;
                        }
                        _ => break,
                    }
                }
                if matches!(self.nodes.parent_kind(node), AstKind::JSXClosingElement(_)) {
                    continue;
                }
                let span = self.nodes.kind(node).span();
                let Some(resolved) = resolve(symbol, members) else {
                    continue;
                };
                let (hook, text) = match &resolved.entry.entry {
                    ModuleManifest::Hook { .. } => {
                        let Some(hook) = resolved.entry.path.last() else {
                            continue;
                        };
                        let text = match self.nodes.parent_kind(node) {
                            AstKind::CallExpression(call) if call.callee.span() == span => {
                                format!("{}()", self.text(span))
                            }
                            _ => self.text(span).to_string(),
                        };
                        (hook.clone(), text)
                    }
                    ModuleManifest::ContextConsumer { context_hook } => {
                        let text = if jsx {
                            format!("<{}>", self.text(span))
                        } else {
                            self.text(span).to_string()
                        };
                        (context_hook.clone(), text)
                    }
                    _ => continue,
                };
                readers.push(Reader { hook, span, text });
            }
        }
        readers.sort_by_key(|reader| reader.span.start);
        readers
    }

    fn nearest_root(
        &self,
        part: NodeId,
        context_hook: &str,
        tagged: &HashMap<NodeId, Tagged<'a>>,
    ) -> Option<NodeId> {
        let mut child = self.nodes.kind(part).span();
        for ancestor in self.nodes.ancestors(part) {
            match ancestor.kind() {
                AstKind::JSXElement(element) => {
                    match tagged
                        .get(&ancestor.id())
                        .map(|tag| &tag.resolved.entry.entry)
                    {
                        Some(ModuleManifest::Root {
                            context_hook: hook, ..
                        }) if hook == context_hook => return Some(ancestor.id()),
                        Some(ModuleManifest::Root { .. } | ModuleManifest::Part { .. }) => {}
                        Some(_) => return None,
                        None if is_host(&element.opening_element.name) => {}
                        None => return None,
                    }
                }
                AstKind::JSXFragment(_)
                | AstKind::JSXExpressionContainer(_)
                | AstKind::ParenthesizedExpression(_) => {}
                AstKind::ConditionalExpression(conditional) => {
                    if contains(conditional.test.span(), child) {
                        return None;
                    }
                }
                AstKind::LogicalExpression(logical) => {
                    if contains(logical.left.span(), child) {
                        return None;
                    }
                }
                _ => return None,
            }
            child = ancestor.kind().span();
        }
        None
    }

    fn function_opted_out(&self, node: NodeId) -> bool {
        self.nodes
            .ancestors(node)
            .any(|ancestor| match ancestor.kind() {
                AstKind::Function(function) => {
                    function.body.as_deref().is_some_and(function_opts_out)
                }
                AstKind::ArrowFunctionExpression(arrow) => arrow_opts_out(arrow),
                _ => false,
            })
    }

    fn copy(
        &self,
        output: &mut SharedHooks<'_>,
        copies: &mut HashMap<String, Option<String>>,
        tag: &Tagged<'_>,
        kind: CopyKind,
        context_hook: &str,
    ) -> Option<String> {
        let resolved = &tag.resolved;
        let (path, local) = resolved.file.as_ref()?;
        let kit = copies
            .entry(format!("{}\0{local}", path.display()))
            .or_insert_with(|| ark_kit_part(path, local).then(String::new))
            .is_some();
        if kit {
            let name = self.text(tag.element.opening_element.name.span());
            return Some(format!("{name}.{PAIRED}"));
        }
        let package = package_name(&resolved.entry.module);
        let id = format!(
            "{HOOK_MODULE_PREFIX}{local}.js?spec={:016x}",
            fnv1a(&format!(
                "{package}@{}\0pair\0{local}",
                resolved.entry.version
            ))
        );
        copies
            .entry(id.clone())
            .or_insert_with(|| {
                let (code, map) = patch(self.loader, path, local, kind, context_hook).ok()?;
                Some(output.add_module(HookModule {
                    id,
                    name: local.clone(),
                    code,
                    map,
                }))
            })
            .clone()
    }

    fn root_edits(
        &self,
        element: &JSXElement<'_>,
        closing: Span,
        local: &str,
        param: &str,
    ) -> Vec<Edit> {
        let opening = &element.opening_element;
        let mut edits = vec![Edit {
            span: opening.name.span(),
            text: local.to_string(),
        }];
        let children: Vec<&JSXChild<'_>> = element
            .children
            .iter()
            .filter(|child| match child {
                JSXChild::Text(text) => {
                    !(text.value.contains('\n') && text.value.trim().is_empty())
                }
                JSXChild::ExpressionContainer(container) => {
                    !matches!(container.expression, JSXExpression::EmptyExpression(_))
                }
                _ => true,
            })
            .collect();
        let single = match children.as_slice() {
            [JSXChild::Element(child)] => Some(child.span),
            [JSXChild::Fragment(child)] => Some(child.span),
            [JSXChild::ExpressionContainer(container)] => {
                container.expression.as_expression().map(GetSpan::span)
            }
            _ => None,
        };
        let open = Span::new(opening.span.end - 1, opening.span.end);
        match single {
            Some(child) => {
                edits.push(Edit {
                    span: Span::new(open.start, child.start),
                    text: format!(" {RENDER_PROP}={{({param}) => ("),
                });
                edits.push(Edit {
                    span: Span::new(child.end, closing.end),
                    text: ")} />".to_string(),
                });
            }
            None => {
                edits.push(Edit {
                    span: open,
                    text: format!(" {RENDER_PROP}={{({param}) => <>"),
                });
                edits.push(Edit {
                    span: closing,
                    text: "</>} />".to_string(),
                });
            }
        }
        edits
    }

    fn text(&self, span: Span) -> &'a str {
        span.source_text(self.source)
    }
}

fn api_name(context_hook: &str) -> String {
    let name = context_hook
        .strip_prefix("use")
        .and_then(|rest| rest.strip_suffix("Context"))
        .unwrap_or("api");
    let mut chars = name.chars();
    match chars.next() {
        Some(first) => format!("{}{}Api", first.to_ascii_lowercase(), chars.as_str()),
        None => "api".to_string(),
    }
}

fn provider_name(context_hook: &str) -> Option<String> {
    let name = context_hook.strip_prefix("use")?.strip_suffix("Context")?;
    Some(format!("{name}Provider"))
}

fn package_name(module: &str) -> &str {
    let segments = if module.starts_with('@') { 2 } else { 1 };
    match module.match_indices('/').nth(segments - 1) {
        Some((index, _)) => &module[..index],
        None => module,
    }
}

fn is_host(name: &JSXElementName<'_>) -> bool {
    matches!(
        name,
        JSXElementName::Identifier(_) | JSXElementName::NamespacedName(_)
    )
}

fn contains(outer: Span, inner: Span) -> bool {
    outer.start <= inner.start && inner.end <= outer.end
}

fn patch(
    loader: &MachineLoader,
    path: &Path,
    local: &str,
    kind: CopyKind,
    context_hook: &str,
) -> Result<(String, String), String> {
    let source = fs::read_to_string(path).map_err(|error| error.to_string())?;
    if source.contains("zag$") {
        return Err(format!("{} already uses zag$ names", path.display()));
    }
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return Err(format!("{} does not parse", path.display()));
    }
    let program = &parsed.program;
    let arrow = component(program, local).ok_or_else(|| format!("{local} is not a component"))?;
    if arrow.params.rest.is_some() || arrow.params.items.is_empty() {
        return Err(format!("{local} has no props parameter"));
    }
    let param = &arrow.params.items[0];
    let BindingPattern::BindingIdentifier(props) = &param.pattern else {
        return Err(format!("{local} destructures its props"));
    };
    if param.initializer.is_some() {
        return Err(format!("{local} has a default for its props"));
    }
    let dir = path.parent().unwrap_or(Path::new("."));
    let body = arrow
        .body
        .as_function_body()
        .ok_or_else(|| format!("{local} has an expression body"))?;
    let mut edits = vec![Edit {
        span: Span::empty(body.span.start + 1),
        text: "\n\t\"use no memo\";".to_string(),
    }];
    for statement in &program.body {
        if let Statement::ImportDeclaration(declaration) = statement {
            let only_context_hook = kind == CopyKind::Part
                && matches!(
                    declaration.specifiers.as_deref().map(|specifiers| specifiers.as_slice()),
                    Some([ImportDeclarationSpecifier::ImportSpecifier(named)])
                        if named.local.name == context_hook
                );
            if only_context_hook {
                edits.push(Edit {
                    span: declaration.span,
                    text: String::new(),
                });
                continue;
            }
            let resolved = resolve_import(loader, &declaration.source.value, dir)
                .map_err(|diagnostic| diagnostic.message)?;
            if resolved != declaration.source.value.as_str() {
                edits.push(Edit {
                    span: declaration.source.span,
                    text: js_string(&resolved),
                });
            }
        }
    }
    let prop = match kind {
        CopyKind::Root => RENDER_PROP,
        CopyKind::Part => API_PROP,
    };
    edits.push(Edit {
        span: param.pattern.span(),
        text: format!("{{ {prop}, ...{} }}", props.name),
    });
    match kind {
        CopyKind::Root => edits.extend(root_children(arrow, context_hook)?),
        CopyKind::Part => {
            let semantic = SemanticBuilder::new()
                .with_build_nodes(true)
                .build(program)
                .semantic;
            let reads: Vec<Span> = semantic
                .nodes()
                .iter()
                .filter_map(|node| match node.kind() {
                    AstKind::CallExpression(call)
                        if contains(arrow.span, call.span)
                            && call.arguments.is_empty()
                            && matches!(&call.callee, Expression::Identifier(id) if id.name == context_hook) =>
                    {
                        Some(call.span)
                    }
                    _ => None,
                })
                .collect();
            let [read] = reads.as_slice() else {
                return Err(format!(
                    "{local} calls {context_hook}() {} times",
                    reads.len()
                ));
            };
            edits.push(Edit {
                span: *read,
                text: API_PROP.to_string(),
            });
        }
    }
    edits.sort_by_key(|edit| (edit.span.start, edit.span.end));
    Ok(sourcemap::apply(&source, path, &edits))
}

fn ark_kit_part(path: &Path, local: &str) -> bool {
    let Ok(source) = fs::read_to_string(path) else {
        return false;
    };
    let allocator = Allocator::default();
    let source_type = SourceType::from_path(path).unwrap_or_default();
    let parsed = Parser::new(&allocator, &source, source_type).parse();
    if !parsed.diagnostics.is_empty() {
        return false;
    }
    let program = &parsed.program;
    let create_parts: Vec<&str> = program
        .body
        .iter()
        .filter_map(|statement| match statement {
            Statement::ImportDeclaration(declaration)
                if declaration.source.value == ARK_KIT
                    && declaration.import_kind == ImportOrExportKind::Value =>
            {
                declaration.specifiers.as_deref()
            }
            _ => None,
        })
        .flatten()
        .filter_map(|specifier| match specifier {
            ImportDeclarationSpecifier::ImportSpecifier(named)
                if named.imported.name() == "createParts"
                    && named.import_kind == ImportOrExportKind::Value =>
            {
                Some(named.local.name.as_str())
            }
            _ => None,
        })
        .collect();
    let init = |name: &str| {
        program.body.iter().find_map(|statement| {
            let declaration = match statement {
                Statement::VariableDeclaration(declaration) => declaration,
                Statement::ExportDeclaration(export) => match &export.declaration {
                    Declaration::VariableDeclaration(declaration) => declaration,
                    _ => return None,
                },
                _ => return None,
            };
            if !declaration.kind.is_const() {
                return None;
            }
            declaration
                .declarations
                .iter()
                .find_map(|declarator| match &declarator.id {
                    BindingPattern::BindingIdentifier(id) if id.name == name => {
                        declarator.init.as_ref()
                    }
                    _ => None,
                })
        })
    };
    let Some(Expression::StaticMemberExpression(member)) =
        init(local).map(Expression::without_parentheses)
    else {
        return false;
    };
    let Expression::Identifier(parts) = &member.object else {
        return false;
    };
    matches!(
        init(&parts.name).map(Expression::without_parentheses),
        Some(Expression::CallExpression(call))
            if matches!(&call.callee, Expression::Identifier(id) if create_parts.contains(&id.name.as_str()))
    )
}

fn component<'p>(program: &'p Program<'p>, local: &str) -> Option<&'p ArrowFunctionExpression<'p>> {
    program.body.iter().find_map(|statement| {
        let Statement::VariableDeclaration(declaration) = statement else {
            return None;
        };
        declaration.declarations.iter().find_map(|declarator| {
            match &declarator.id {
                BindingPattern::BindingIdentifier(id) if id.name == local => {}
                _ => return None,
            }
            match declarator.init.as_ref()?.without_parentheses() {
                Expression::ArrowFunctionExpression(arrow) => Some(&**arrow),
                Expression::CallExpression(call)
                    if matches!(&call.callee, Expression::Identifier(id) if id.name == "forwardRef") =>
                {
                    match call.arguments.first()? {
                        Argument::ArrowFunctionExpression(arrow) => Some(&**arrow),
                        _ => None,
                    }
                }
                _ => None,
            }
        })
    })
}

fn root_children(
    arrow: &ArrowFunctionExpression<'_>,
    context_hook: &str,
) -> Result<[Edit; 2], String> {
    let provider = provider_name(context_hook)
        .ok_or_else(|| format!("{context_hook} is not named use<Name>Context"))?;
    let returned = arrow
        .body
        .as_function_body()
        .ok_or("the root has an expression body")?
        .statements
        .iter()
        .rev()
        .find_map(|statement| match statement {
            Statement::ReturnStatement(ret) => Some((ret.span, ret.argument.as_ref()?)),
            _ => None,
        })
        .ok_or("the root returns nothing")?;
    let (ret, returned) = returned;
    let (callee, mut props) = jsx_call(returned).ok_or("the root does not return jsx()")?;
    if !matches!(callee, Expression::Identifier(id) if id.name == provider.as_str()) {
        return Err(format!("the root does not render {provider} first"));
    }
    let api = props
        .properties
        .iter()
        .find_map(|property| match property {
            ObjectPropertyKind::ObjectProperty(property)
                if property.key.static_name().as_deref() == Some("value") =>
            {
                match &property.value {
                    Expression::Identifier(id) => Some(id.name.to_string()),
                    _ => None,
                }
            }
            _ => None,
        })
        .ok_or_else(|| format!("{provider} has no identifier value"))?;
    loop {
        let children = props.properties.iter().find_map(|property| match property {
            ObjectPropertyKind::ObjectProperty(property)
                if property.key.static_name().as_deref() == Some("children") =>
            {
                Some(property)
            }
            _ => None,
        });
        match children {
            Some(property) => match jsx_call(&property.value) {
                Some((_, inner)) => props = inner,
                None => {
                    return Ok([
                        children_binding(ret, &api),
                        Edit {
                            span: property.span,
                            text: format!("children: {CHILDREN}"),
                        },
                    ]);
                }
            },
            None => {
                let last = props
                    .properties
                    .last()
                    .ok_or("the innermost element has no props")?;
                return Ok([
                    children_binding(ret, &api),
                    Edit {
                        span: Span::empty(last.span().end),
                        text: format!(", children: {CHILDREN}"),
                    },
                ]);
            }
        }
    }
}

fn children_binding(ret: Span, api: &str) -> Edit {
    Edit {
        span: Span::empty(ret.start),
        text: format!("const {CHILDREN} = {RENDER_PROP}({api});\n\t"),
    }
}

fn jsx_call<'e>(
    expression: &'e Expression<'e>,
) -> Option<(&'e Expression<'e>, &'e ObjectExpression<'e>)> {
    let Expression::CallExpression(call) = expression.without_parentheses() else {
        return None;
    };
    let call: &CallExpression<'_> = call;
    if !matches!(&call.callee, Expression::Identifier(id) if id.name == "jsx" || id.name == "jsxs")
    {
        return None;
    }
    let [callee, props, ..] = call.arguments.as_slice() else {
        return None;
    };
    let Argument::ObjectExpression(props) = props else {
        return None;
    };
    Some((callee.as_expression()?, props))
}
