use std::cell::RefCell;
use std::collections::HashMap;
use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_ast::AstKind;
use oxc_ast::ast::{
    Argument, ArrayExpressionElement, ArrowFunctionExpression, BindingPattern, CallExpression,
    Declaration, Expression, ImportDeclarationSpecifier, ImportOrExportKind, JSXAttributeItem,
    JSXAttributeName, JSXAttributeValue, JSXChild, JSXElement, JSXElementName, JSXExpression,
    JSXMemberExpression, JSXMemberExpressionObject, ObjectExpression, ObjectPropertyKind, Program,
    Statement,
};
use oxc_parser::Parser;
use oxc_semantic::{AstNodes, Scoping, SemanticBuilder};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::node::NodeId;
use oxc_syntax::operator::{LogicalOperator, UnaryOperator};
use oxc_syntax::symbol::SymbolId;

use super::root_spec::{UseFlow, resolved_imports, root_literals, use_flow};
use super::shared::{HOOK_MODULE_PREFIX, SharedHooks, fnv1a, resolve_import};
use super::sourcemap::{self, Edit};
use super::{
    ARK_KIT, HookModule, Spec, TransformOptions, effective_spec, spec_key, transform_module,
};
use crate::codegen::rewrite::{is_identifier, js_string};
use crate::cross_file::{ExportMap, Imported, Origin};
use crate::diagnostics::{Diagnostic, DiagnosticCode, Severity};
use crate::directives::{arrow_opts_out, function_opts_out};
use crate::machine_loader::MachineLoader;
use crate::manifest::{ManifestEntry, ModuleManifest};
use crate::source_reads::read_source;

const RENDER_PROP: &str = "zag$render";
const API_PROP: &str = "zag$api";
const CHILDREN: &str = "zag$children";
const PAIRED: &str = "zag$paired";

pub(super) struct Pairing<'s, 'a> {
    pub loader: &'s MachineLoader,
    pub options: &'s TransformOptions,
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
                && !self.options.module_manifest_provider.handles(specifier)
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
                    let entry = self.options.module_manifest_provider.resolve(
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
        let mut copies: HashMap<String, Option<Copied>> = HashMap::new();
        let mut shapes: HashMap<String, Option<InlineShape>> = HashMap::new();
        let mut root_hooks = RootHooks::default();
        let mut hoisted: HashMap<u32, (Hoist, Vec<String>)> = HashMap::new();
        let mut copied_roots: Vec<CopiedRoot<'a>> = Vec::new();
        let mut edited: Vec<(Span, Span)> = Vec::new();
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
            let hooked = self
                .hoist(tag, &tagged, edits)
                .and_then(|hoist| {
                    Some((hoist, self.root_hook(&mut root_hooks, tag, context_hook)?))
                })
                .filter(|(hoist, _)| self.isolated(hoist.ret, root, context_hook, &tagged));
            let root_copy = match hooked {
                Some(_) => None,
                None => match self.copy(output, &mut copies, tag, CopyKind::Root, context_hook) {
                    Some(copied) => Some(copied),
                    None => continue,
                },
            };
            let root_presence = match (&hooked, &root_copy) {
                (Some((_, hook)), _) => hook.presence.clone(),
                (None, Some(copied)) => copied.presence.clone(),
                (None, None) => None,
            };
            let single = match hooked {
                Some(_) => None,
                None => single_child(tag.element),
            };
            members.sort_by_key(|part| tagged[part].element.span.start);
            let mut part_edits = Vec::new();
            for part in members {
                let part_tag = &tagged[&part];
                let inline = self.inline_member(
                    &mut shapes,
                    &tagged,
                    part,
                    root,
                    context_hook,
                    root_presence.as_ref(),
                );
                if let Some(mut inline) = inline {
                    inline.braces = matches!(
                        self.nodes.parent_kind(part),
                        AstKind::JSXElement(_) | AstKind::JSXFragment(_)
                    ) && single != Some(part_tag.element.span);
                    part_edits.push((part_tag.element, PartEdit::Inline(Box::new(inline))));
                } else if let Some(copied) =
                    self.copy(output, &mut copies, part_tag, CopyKind::Part, context_hook)
                {
                    part_edits.push((part_tag.element, PartEdit::Copy(copied.local)));
                }
            }
            if part_edits.is_empty() {
                continue;
            }
            let param = output.fresh(&api_name(context_hook));
            let parts_presence = part_edits.iter().any(|(_, part_edit)| {
                matches!(part_edit, PartEdit::Inline(inline) if inline.shape.presence.is_some())
            });
            let presence = match (hooked, root_copy) {
                (Some((hoist, hook)), _) => {
                    let keyed = tag.element.opening_element.attributes.iter().any(|attribute| {
                        matches!(attribute, JSXAttributeItem::Attribute(attribute) if attribute.is_key())
                    });
                    let inlined: Vec<Span> = part_edits
                        .iter()
                        .filter(|(_, part_edit)| matches!(part_edit, PartEdit::Inline(_)))
                        .map(|(element, _)| element.span)
                        .collect();
                    let providers = self.reads_context(root, tag.element, &inlined)
                        || keyed && hook.levels.iter().all(|level| level.provider);
                    let presence = (parts_presence
                        || providers
                            && hook
                                .levels
                                .iter()
                                .any(|level| level.value == Some(LevelValue::Presence)))
                    .then(|| output.fresh(&presence_name(&param)));
                    let Some((declaration, root_edits)) = self.hook_edits(
                        tag,
                        closing.span,
                        &hook,
                        output,
                        &param,
                        presence.as_deref(),
                        providers,
                    ) else {
                        continue;
                    };
                    edits.extend(root_edits);
                    hoisted
                        .entry(hoist.ret.start)
                        .or_insert_with(|| (hoist, Vec::new()))
                        .1
                        .push(declaration);
                    presence
                }
                (None, Some(root_copy)) => {
                    let presence = parts_presence.then(|| output.fresh(&presence_name(&param)));
                    let params = match &presence {
                        Some(presence) => format!("{param}, {presence}"),
                        None => param.clone(),
                    };
                    copied_roots.push(CopiedRoot {
                        element: tag.element,
                        closing: closing.span,
                        local: root_copy.local,
                        param: param.clone(),
                        params,
                        single,
                    });
                    presence
                }
                (None, None) => continue,
            };
            let presence = presence.unwrap_or_default();
            for (element, part_edit) in part_edits {
                edited.push((element.span, tag.element.span));
                match part_edit {
                    PartEdit::Copy(local) => {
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
                    PartEdit::Inline(inline) => {
                        edits.extend(inline.edits(element, output, &param, &presence));
                    }
                }
            }
        }
        let mut taken: Vec<Span> = Vec::new();
        for copied in copied_roots {
            let mut slots = Vec::new();
            slot_children(&copied.element.children, &edited, &mut slots);
            slots.retain(|slot| {
                let free = !taken.contains(&slot.span());
                if free {
                    taken.push(slot.span());
                }
                free
            });
            let token = (!slots.is_empty()).then(|| {
                let helper = output.module(slot_module());
                let token = output.fresh(&slots_name(&copied.param));
                for (index, slot) in slots.iter().enumerate() {
                    edits.extend(slot.edits(&helper, &token, index));
                }
                token
            });
            edits.extend(self.root_edits(&copied, token.as_deref()));
        }
        for (start, (Hoist { indent, body, .. }, declarations)) in hoisted {
            let declarations = declarations.join(&format!("\n{indent}"));
            let Some((outer, end)) = body else {
                edits.push(Edit {
                    span: Span::empty(start),
                    text: format!("{declarations}\n{indent}"),
                });
                continue;
            };
            edits.push(Edit {
                span: Span::empty(start),
                text: format!("{{\n{indent}{declarations}\n{indent}return "),
            });
            edits.push(Edit {
                span: Span::empty(end),
                text: format!(";\n{outer}}}"),
            });
        }
    }

    fn inline_part(
        &self,
        shapes: &mut HashMap<String, Option<InlineShape>>,
        tag: &Tagged<'_>,
        context_hook: &str,
    ) -> Option<InlineShape> {
        let (path, local) = tag.resolved.file.as_ref()?;
        shapes
            .entry(format!("{}\0{local}", path.display()))
            .or_insert_with(|| inline_shape(self.loader, path, local, context_hook))
            .clone()
    }

    #[allow(clippy::too_many_arguments)]
    fn inline_member(
        &self,
        shapes: &mut HashMap<String, Option<InlineShape>>,
        tagged: &HashMap<NodeId, Tagged<'a>>,
        part: NodeId,
        root: NodeId,
        context_hook: &str,
        root_presence: Option<&String>,
    ) -> Option<InlinePart> {
        let part_tag = &tagged[&part];
        let nested = tagged.values().any(|other| {
            other.element.span != part_tag.element.span
                && contains(part_tag.element.opening_element.span, other.element.span)
        });
        if nested {
            return None;
        }
        let shape = self.inline_part(shapes, part_tag, context_hook)?;
        if let Some(presence) = &shape.presence
            && (root_presence != Some(presence) || !self.directly_under(part, root, tagged))
        {
            return None;
        }
        self.inline_attributes(part_tag.element, &shape)
    }

    fn inline_attributes(
        &self,
        element: &JSXElement<'_>,
        shape: &InlineShape,
    ) -> Option<InlinePart> {
        let mut args = Vec::new();
        let mut locals = Vec::new();
        let mut entries = Vec::new();
        let mut dynamic = false;
        let mut key = None;
        let mut reference = None;
        let mut omitted = Vec::new();
        for attribute in &element.opening_element.attributes {
            let JSXAttributeItem::Attribute(attribute) = attribute else {
                return None;
            };
            let name = match &attribute.name {
                JSXAttributeName::Identifier(id) => id.name.to_string(),
                JSXAttributeName::NamespacedName(name) => {
                    format!("{}:{}", name.namespace.name, name.name.name)
                }
            };
            let text = self.text(attribute.span).to_string();
            match name.as_str() {
                "key" => {
                    key = Some(text);
                    continue;
                }
                "ref" => {
                    reference = Some(text);
                    continue;
                }
                _ => {}
            }
            if shape.omit.contains(&name) {
                let value = match &attribute.value {
                    None => "true".to_string(),
                    Some(JSXAttributeValue::StringLiteral(literal))
                        if !literal.value.contains('&') =>
                    {
                        js_string(&literal.value)
                    }
                    Some(JSXAttributeValue::ExpressionContainer(container)) => {
                        let expression = container.expression.as_expression()?;
                        if !is_literal(expression)
                            && !matches!(
                                expression.without_parentheses(),
                                Expression::Identifier(_)
                            )
                        {
                            return None;
                        }
                        self.text(expression.without_parentheses().span())
                            .to_string()
                    }
                    _ => return None,
                };
                if omitted.iter().any(|(omit, _)| *omit == name) {
                    return None;
                }
                omitted.push((name, value));
                continue;
            }
            let is_arg = shape.args.as_ref().is_some_and(|keys| keys.contains(&name));
            let value = match &attribute.value {
                None => "true".to_string(),
                Some(JSXAttributeValue::StringLiteral(literal)) => {
                    if literal.value.contains('&') {
                        return None;
                    }
                    js_string(&literal.value)
                }
                Some(JSXAttributeValue::ExpressionContainer(container)) => {
                    let expression = container.expression.as_expression()?;
                    dynamic |= is_arg && !is_literal(expression);
                    self.text(expression.span()).to_string()
                }
                Some(_) if is_arg => return None,
                Some(value) => self.text(value.span()).to_string(),
            };
            let entry = format!("{}: {value}", property_key(&name));
            entries.push(entry.clone());
            if is_arg {
                if args.iter().any(|(arg, _)| *arg == name) {
                    return None;
                }
                args.push((name, entry));
            } else {
                locals.push(entry);
            }
        }
        let props = if dynamic {
            InlineProps::Split(object(entries.into_iter()))
        } else {
            InlineProps::Merged {
                args: shape
                    .args
                    .as_ref()
                    .map(|_| object(args.into_iter().map(|(_, entry)| entry))),
                locals: object(locals.into_iter()),
            }
        };
        Some(InlinePart {
            shape: shape.clone(),
            props,
            omitted,
            key,
            reference,
            braces: false,
        })
    }

    fn directly_under(
        &self,
        part: NodeId,
        root: NodeId,
        tagged: &HashMap<NodeId, Tagged<'a>>,
    ) -> bool {
        self.nodes
            .ancestor_ids(part)
            .take_while(|&ancestor| ancestor != root)
            .all(|ancestor| !tagged.contains_key(&ancestor))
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
                || !(self.options.module_manifest_provider.handles(source)
                    || source.starts_with('.'))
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
        copies: &mut HashMap<String, Option<Copied>>,
        tag: &Tagged<'_>,
        kind: CopyKind,
        context_hook: &str,
    ) -> Option<Copied> {
        let resolved = &tag.resolved;
        let (path, local) = resolved.file.as_ref()?;
        let kit = copies
            .entry(format!("{}\0{local}", path.display()))
            .or_insert_with(|| {
                ark_kit_part(path, local).then(|| Copied {
                    local: String::new(),
                    presence: None,
                })
            })
            .is_some();
        if kit {
            let name = self.text(tag.element.opening_element.name.span());
            return Some(Copied {
                local: format!("{name}.{PAIRED}"),
                presence: None,
            });
        }
        let id = copy_id(
            package_name(&resolved.entry.module),
            &resolved.entry.version,
            kind,
            path,
            local,
        );
        copies
            .entry(id.clone())
            .or_insert_with(|| {
                let patched = patch(self.loader, path, local, kind, context_hook).ok()?;
                Some(Copied {
                    local: output.add_module(HookModule {
                        id,
                        name: local.clone(),
                        code: patched.code,
                        map: patched.map,
                    }),
                    presence: patched.presence,
                })
            })
            .clone()
    }

    fn hoist(
        &self,
        tag: &Tagged<'a>,
        tagged: &HashMap<NodeId, Tagged<'a>>,
        edits: &[Edit],
    ) -> Option<Hoist> {
        let element = tag.element;
        let opening = element.opening_element.span;
        let closing = element.closing_element.as_ref()?.span;
        let touched = edits.iter().any(|edit| {
            [opening, closing].iter().any(|span| {
                edit.span.start < span.end && span.start < edit.span.end
                    || contains(*span, edit.span)
            })
        });
        let nested = tagged.values().any(|other| {
            other.element.span != element.span && contains(opening, other.element.span)
        });
        let entity = element.opening_element.attributes.iter().any(|attribute| {
            matches!(
                attribute,
                JSXAttributeItem::Attribute(attribute)
                    if matches!(&attribute.value, Some(JSXAttributeValue::StringLiteral(literal)) if literal.value.contains('&'))
            )
        });
        if touched || nested || entity {
            return None;
        }
        let root = self
            .nodes
            .iter()
            .find(|node| matches!(node.kind(), AstKind::JSXElement(found) if found.span == element.span))?
            .id();
        let mut ancestors = self.nodes.ancestor_ids(root);
        let mut last = root;
        let (ret, body, function) = loop {
            let ancestor = ancestors.next()?;
            match self.nodes.kind(ancestor) {
                AstKind::JSXElement(outer) if is_host(&outer.opening_element.name) => {}
                AstKind::JSXFragment(_) | AstKind::ParenthesizedExpression(_) => {}
                AstKind::ReturnStatement(ret) => {
                    let AstKind::FunctionBody(_) = self.nodes.kind(ancestors.next()?) else {
                        return None;
                    };
                    break (ret.span, false, ancestors.next()?);
                }
                AstKind::ArrowFunctionExpression(arrow) => {
                    let expression = arrow.get_expression()?;
                    if self.nodes.kind(last).span() != expression.span() {
                        return None;
                    }
                    break (expression.span(), true, ancestor);
                }
                _ => return None,
            }
            last = ancestor;
        };
        if !self.is_component(function) {
            return None;
        }
        let early = self.nodes.iter().any(|node| {
            matches!(node.kind(), AstKind::ReturnStatement(other) if other.span != ret)
                && self.nodes.ancestors(node.id()).find_map(|ancestor| {
                    matches!(
                        ancestor.kind(),
                        AstKind::Function(_) | AstKind::ArrowFunctionExpression(_)
                    )
                    .then(|| ancestor.id())
                }) == Some(function)
        });
        if early {
            return None;
        }
        let line = &self.source[..ret.start as usize];
        let line = &line[line.rfind('\n').map_or(0, |index| index + 1)..];
        let indent: String = line.chars().take_while(|c| c.is_whitespace()).collect();
        let (indent, body) = match (body, line.chars().all(char::is_whitespace)) {
            (true, _) => (format!("{indent}  "), Some((indent, ret.end))),
            (false, true) => (indent, None),
            (false, false) => (String::new(), None),
        };
        Some(Hoist { ret, indent, body })
    }

    fn is_component(&self, function: NodeId) -> bool {
        let named = |name: &str| {
            name.starts_with(|first: char| first.is_ascii_uppercase())
                || name.strip_prefix("use").is_some_and(|rest| {
                    rest.is_empty() || rest.starts_with(|next: char| next.is_ascii_uppercase())
                })
        };
        match self.nodes.kind(function) {
            AstKind::Function(found) => {
                if let Some(id) = &found.id {
                    return named(&id.name);
                }
            }
            AstKind::ArrowFunctionExpression(_) => {}
            _ => return false,
        }
        match self.nodes.parent_kind(function) {
            AstKind::VariableDeclarator(declarator) => {
                binding_name(&declarator.id).is_some_and(named)
            }
            AstKind::CallExpression(call) => {
                let callee = match &call.callee {
                    Expression::Identifier(id) => Some(id.name.as_str()),
                    Expression::StaticMemberExpression(member) => {
                        Some(member.property.name.as_str())
                    }
                    _ => None,
                };
                matches!(callee, Some("forwardRef" | "memo"))
            }
            _ => false,
        }
    }

    fn root_hook(
        &self,
        hooks: &mut RootHooks,
        tag: &Tagged<'_>,
        context_hook: &str,
    ) -> Option<RootHook> {
        let (path, local) = tag.resolved.file.as_ref()?;
        let package = package_name(&tag.resolved.entry.module);
        let version = &tag.resolved.entry.version;
        let literals = root_literals(tag.element);
        let flow = if literals.is_empty() {
            None
        } else {
            hooks
                .flows
                .entry(format!("{}\0{local}", path.display()))
                .or_insert_with(|| use_flow(self.loader, path, local))
                .clone()
        };
        let specialised = flow.and_then(|flow| {
            let admitted = flow.admitted(&literals);
            if admitted.is_empty() {
                return None;
            }
            let spec = hooks
                .specs
                .entry(format!("{}\0{}", flow.path.display(), spec_key(&admitted)))
                .or_insert_with(|| {
                    effective_spec(
                        self.loader,
                        flow.path.parent().unwrap_or(Path::new(".")),
                        &flow.package,
                        &admitted,
                        self.options.specialise_min_saving_percent,
                    )
                })
                .clone();
            (!spec.is_empty()).then_some((flow, spec))
        });
        let source = package_relative(path);
        let key = match &specialised {
            Some((_, spec)) => format!(
                "{package}@{version}\0hook\0{source}\0{local}\0{}",
                spec_key(spec)
            ),
            None => format!("{package}@{version}\0hook\0{source}\0{local}"),
        };
        let id = format!(
            "{HOOK_MODULE_PREFIX}use{local}.js?spec={:016x}",
            fnv1a(&key)
        );
        hooks
            .hooks
            .entry(id.clone())
            .or_insert_with(|| {
                if ark_kit_part(path, local) {
                    return None;
                }
                let copy = specialised.and_then(|(flow, spec)| {
                    let modules = self.specialised_use(&flow, &spec, &key)?;
                    Some((flow.path, modules))
                });
                let replaced = copy
                    .as_ref()
                    .map(|(use_path, modules)| (use_path.as_path(), modules[0].id.as_str()));
                let mut hook =
                    root_hook(self.loader, path, local, context_hook, id, replaced).ok()?;
                hook.modules = copy.map(|(_, modules)| modules).unwrap_or_default();
                Some(hook)
            })
            .clone()
    }

    fn specialised_use(&self, flow: &UseFlow, spec: &Spec, key: &str) -> Option<Vec<HookModule>> {
        let patched = flow.patched(spec)?;
        let output = transform_module(
            self.loader,
            self.options,
            self.exports,
            &patched,
            &flow.path,
        );
        if output.map.is_none()
            || output.hooks.is_empty()
            || output
                .diagnostics
                .iter()
                .any(|diagnostic| diagnostic.severity >= Severity::Warning)
        {
            return None;
        }
        let (code, map) = resolved_imports(self.loader, &output.code, &flow.path)?;
        let id = format!(
            "{HOOK_MODULE_PREFIX}{}.js?spec={:016x}",
            flow.name,
            fnv1a(&format!("{key}\0use"))
        );
        let mut modules = vec![HookModule {
            id,
            name: flow.name.clone(),
            code,
            map,
        }];
        modules.extend(output.hooks);
        Some(modules)
    }

    fn isolated(
        &self,
        scope: Span,
        root: NodeId,
        context_hook: &str,
        tagged: &HashMap<NodeId, Tagged<'a>>,
    ) -> bool {
        let own_part = |id: NodeId| {
            tagged.get(&id).is_some_and(|tag| {
                matches!(&tag.resolved.entry.entry, ModuleManifest::Part { context_hook: hook, .. } if hook == context_hook)
            }) && self.nearest_root(id, context_hook, tagged) == Some(root)
        };
        !self.nodes.iter().any(|node| {
            let span = node.kind().span();
            if node.id() == root || !contains(scope, span) {
                return false;
            }
            match node.kind() {
                AstKind::JSXElement(inner) => {
                    !is_host(&inner.opening_element.name) && !own_part(node.id())
                }
                AstKind::JSXSpreadChild(_) => true,
                AstKind::JSXExpressionContainer(container) => {
                    matches!(
                        self.nodes.parent_kind(node.id()),
                        AstKind::JSXElement(_) | AstKind::JSXFragment(_)
                    ) && container
                        .expression
                        .as_expression()
                        .is_some_and(|expression| !inert(expression))
                }
                _ => false,
            }
        })
    }

    fn reads_context(&self, root: NodeId, element: &JSXElement<'_>, inlined: &[Span]) -> bool {
        self.nodes.iter().any(|node| {
            let span = node.kind().span();
            if node.id() == root || !contains(element.span, span) {
                return false;
            }
            match node.kind() {
                AstKind::JSXElement(inner) => {
                    !is_host(&inner.opening_element.name) && !inlined.contains(&inner.span)
                }
                AstKind::JSXSpreadChild(_) => true,
                AstKind::JSXExpressionContainer(container) => {
                    matches!(
                        self.nodes.parent_kind(node.id()),
                        AstKind::JSXElement(_) | AstKind::JSXFragment(_)
                    ) && container
                        .expression
                        .as_expression()
                        .is_some_and(|expression| !inert(expression))
                }
                _ => false,
            }
        })
    }

    #[allow(clippy::too_many_arguments)]
    fn hook_edits(
        &self,
        tag: &Tagged<'_>,
        closing: Span,
        hook: &RootHook,
        output: &mut SharedHooks<'_>,
        param: &str,
        presence: Option<&str>,
        providers: bool,
    ) -> Option<(String, Vec<Edit>)> {
        let element = tag.element;
        let mut entries = Vec::new();
        let mut key = None;
        let mut reference = None;
        for attribute in &element.opening_element.attributes {
            let attribute = match attribute {
                JSXAttributeItem::SpreadAttribute(spread) => {
                    entries.push(format!("...{}", self.text(spread.argument.span())));
                    continue;
                }
                JSXAttributeItem::Attribute(attribute) => attribute,
            };
            let name = match &attribute.name {
                JSXAttributeName::Identifier(id) => id.name.to_string(),
                JSXAttributeName::NamespacedName(name) => {
                    format!("{}:{}", name.namespace.name, name.name.name)
                }
            };
            match name.as_str() {
                "key" => {
                    key = Some(self.text(attribute.span).to_string());
                    continue;
                }
                "ref" if hook.forwards_ref => {
                    reference = Some(self.text(attribute.span).to_string());
                    continue;
                }
                _ => {}
            }
            let value = match &attribute.value {
                None => "true".to_string(),
                Some(JSXAttributeValue::StringLiteral(literal)) => js_string(&literal.value),
                Some(JSXAttributeValue::ExpressionContainer(container)) => self
                    .text(container.expression.as_expression()?.span())
                    .to_string(),
                Some(value) => self.text(value.span()).to_string(),
            };
            entries.push(format!("{}: {value}", property_key(&name)));
        }
        if reference.is_some() && hook.levels.iter().all(|level| level.provider) {
            return None;
        }
        let (_, local) = tag.resolved.file.as_ref()?;
        let mut names = vec![param.to_string(), presence.unwrap_or_default().to_string()];
        let mut openings = Vec::new();
        let mut closings = Vec::new();
        let innermost = hook.levels.iter().rposition(|level| !level.provider);
        for (index, level) in hook.levels.iter().enumerate() {
            names.push(String::new());
            if level.provider && !providers {
                continue;
            }
            let (tag_name, base) = match &level.callee {
                Callee::Name(path, name) => (output.import(path, name), name.clone()),
                Callee::Member(path, name, property) => (
                    format!("{}.{property}", output.import(path, name)),
                    local.clone(),
                ),
            };
            let mut text = format!("<{tag_name}");
            if openings.is_empty()
                && let Some(key) = &key
            {
                text.push_str(&format!(" {key}"));
            }
            match level.value {
                Some(LevelValue::Api) => text.push_str(&format!(" value={{{param}}}")),
                Some(LevelValue::Presence) => {
                    text.push_str(&format!(" value={{{}}}", presence?));
                }
                None => {
                    let name = output.fresh(&level_name(&base));
                    text.push_str(&format!(" {{...{name}}}"));
                    names[index + 2] = name;
                }
            }
            if Some(index) == innermost
                && let Some(reference) = &reference
            {
                text.push_str(&format!(" {reference}"));
            }
            text.push('>');
            openings.push(text);
            closings.push(format!("</{tag_name}>"));
        }
        while names.last().is_some_and(String::is_empty) {
            names.pop();
        }
        for module in &hook.modules {
            output.emit(module.clone());
        }
        let hook_local = output.module(hook.module.clone());
        let declaration = format!(
            "const [{}] = {hook_local}({});",
            names.join(", "),
            object(entries.into_iter())
        );
        let (opening, closing_text) = if openings.is_empty() {
            ("<>".to_string(), "</>".to_string())
        } else {
            closings.reverse();
            (openings.concat(), closings.concat())
        };
        Some((
            declaration,
            vec![
                Edit {
                    span: element.opening_element.span,
                    text: opening,
                },
                Edit {
                    span: closing,
                    text: closing_text,
                },
            ],
        ))
    }

    fn root_edits(&self, copied: &CopiedRoot<'_>, token: Option<&str>) -> Vec<Edit> {
        let opening = &copied.element.opening_element;
        let mut edits = vec![Edit {
            span: opening.name.span(),
            text: copied.local.clone(),
        }];
        let params = &copied.params;
        let (render, end) = match token {
            Some(token) => (format!("(({token}) => ({params}) => "), ")({})"),
            None => (format!("({params}) => "), ""),
        };
        let open = Span::new(opening.span.end - 1, opening.span.end);
        match copied.single {
            Some(child) => {
                edits.push(Edit {
                    span: Span::new(open.start, child.start),
                    text: format!(" {RENDER_PROP}={{{render}("),
                });
                edits.push(Edit {
                    span: Span::new(child.end, copied.closing.end),
                    text: format!("){end}}} />"),
                });
            }
            None => {
                edits.push(Edit {
                    span: open,
                    text: format!(" {RENDER_PROP}={{{render}<>"),
                });
                edits.push(Edit {
                    span: copied.closing,
                    text: format!("</>{end}}} />"),
                });
            }
        }
        edits
    }

    fn text(&self, span: Span) -> &'a str {
        span.source_text(self.source)
    }
}

struct CopiedRoot<'a> {
    element: &'a JSXElement<'a>,
    closing: Span,
    local: String,
    param: String,
    params: String,
    single: Option<Span>,
}

enum Slot {
    Element(Span),
    Expression(Span),
}

impl Slot {
    fn span(&self) -> Span {
        match self {
            Slot::Element(span) | Slot::Expression(span) => *span,
        }
    }

    fn edits(&self, helper: &str, token: &str, index: usize) -> [Edit; 2] {
        let (open, close) = match self {
            Slot::Element(_) => ("{", "}"),
            Slot::Expression(_) => ("", ""),
        };
        let span = self.span();
        [
            Edit {
                span: Span::empty(span.start),
                text: format!("{open}{helper}({token}, {index}, () => ("),
            },
            Edit {
                span: Span::empty(span.end),
                text: format!(")){close}"),
            },
        ]
    }
}

fn slot_children(children: &[JSXChild<'_>], edited: &[(Span, Span)], slots: &mut Vec<Slot>) {
    let blocked = |span: Span| {
        edited
            .iter()
            .any(|&(part, owner)| contains(span, part) && !contains(span, owner))
    };
    for child in children {
        match child {
            JSXChild::Element(element) if blocked(element.span) => {
                slot_children(&element.children, edited, slots);
            }
            JSXChild::Element(element) => slots.push(Slot::Element(element.span)),
            JSXChild::Fragment(fragment) if blocked(fragment.span) => {
                slot_children(&fragment.children, edited, slots);
            }
            JSXChild::Fragment(fragment) => slots.push(Slot::Element(fragment.span)),
            JSXChild::ExpressionContainer(container) => {
                if let Some(expression) = container.expression.as_expression()
                    && !is_literal(expression)
                    && !matches!(expression, Expression::Identifier(id) if id.name == "undefined")
                    && !blocked(container.span)
                {
                    slots.push(Slot::Expression(expression.span()));
                }
            }
            JSXChild::Text(_) | JSXChild::Spread(_) => {}
        }
    }
}

fn slots_name(param: &str) -> String {
    match param
        .trim_end_matches(|c: char| c.is_ascii_digit())
        .strip_suffix("Api")
    {
        Some(name) if !name.is_empty() => format!("{name}Slots"),
        _ => "slots".to_string(),
    }
}

const SLOT: &str = "slot";

fn slot_module() -> HookModule {
    let id = format!("{HOOK_MODULE_PREFIX}{SLOT}.js?spec={:016x}", fnv1a(SLOT));
    let code = format!(
        "const cache = new WeakMap();\n\nexport function {SLOT}(token, index, make) {{\n\tlet slots = cache.get(token);\n\tif (slots === void 0) {{\n\t\tslots = [];\n\t\tcache.set(token, slots);\n\t}}\n\tif (!(index in slots)) slots[index] = make();\n\treturn slots[index];\n}}\n"
    );
    virtual_module(id, SLOT, &code)
}

struct Hoist {
    ret: Span,
    indent: String,
    body: Option<(String, u32)>,
}

fn level_name(base: &str) -> String {
    let base = base.strip_suffix("Provider").unwrap_or(base);
    let mut chars = base.chars();
    let name = match chars.next() {
        Some(first) => format!("{}{}", first.to_ascii_lowercase(), chars.as_str()),
        None => "level".to_string(),
    };
    if name.ends_with("Props") {
        name
    } else {
        format!("{name}Props")
    }
}

fn inert(expression: &Expression<'_>) -> bool {
    match expression.without_parentheses() {
        Expression::StringLiteral(_)
        | Expression::NumericLiteral(_)
        | Expression::BooleanLiteral(_)
        | Expression::NullLiteral(_)
        | Expression::BigIntLiteral(_)
        | Expression::TemplateLiteral(_)
        | Expression::UnaryExpression(_)
        | Expression::BinaryExpression(_)
        | Expression::JSXElement(_)
        | Expression::JSXFragment(_) => true,
        Expression::Identifier(id) => id.name == "undefined",
        Expression::ConditionalExpression(conditional) => {
            inert(&conditional.consequent) && inert(&conditional.alternate)
        }
        Expression::LogicalExpression(logical) => {
            inert(&logical.right)
                && (logical.operator == LogicalOperator::And || inert(&logical.left))
        }
        _ => false,
    }
}

#[derive(Clone)]
struct Copied {
    local: String,
    presence: Option<String>,
}

struct Patched {
    code: String,
    map: String,
    presence: Option<String>,
}

fn single_child(element: &JSXElement<'_>) -> Option<Span> {
    let children: Vec<&JSXChild<'_>> = element
        .children
        .iter()
        .filter(|child| match child {
            JSXChild::Text(text) => !(text.value.contains('\n') && text.value.trim().is_empty()),
            JSXChild::ExpressionContainer(container) => {
                !matches!(container.expression, JSXExpression::EmptyExpression(_))
            }
            _ => true,
        })
        .collect();
    match children.as_slice() {
        [JSXChild::Element(child)] => Some(child.span),
        [JSXChild::Fragment(child)] => Some(child.span),
        [JSXChild::ExpressionContainer(container)] => {
            container.expression.as_expression().map(GetSpan::span)
        }
        _ => None,
    }
}

fn presence_name(api: &str) -> String {
    match api
        .trim_end_matches(|c: char| c.is_ascii_digit())
        .strip_suffix("Api")
    {
        Some(name) if !name.is_empty() => format!("{name}Presence"),
        _ => "presence".to_string(),
    }
}

pub(super) fn named_imports<'p>(program: &'p Program<'p>) -> HashMap<&'p str, (&'p str, &'p str)> {
    let mut imports = HashMap::new();
    for statement in &program.body {
        let Statement::ImportDeclaration(declaration) = statement else {
            continue;
        };
        for specifier in declaration.specifiers.iter().flatten() {
            if let ImportDeclarationSpecifier::ImportSpecifier(named) = specifier {
                imports.insert(
                    named.local.name.as_str(),
                    (
                        declaration.source.value.as_str(),
                        named.imported.name().as_str(),
                    ),
                );
            }
        }
    }
    imports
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

fn copy_id(package: &str, version: &str, kind: CopyKind, path: &Path, local: &str) -> String {
    let kind = match kind {
        CopyKind::Root => "root",
        CopyKind::Part => "part",
    };
    format!(
        "{HOOK_MODULE_PREFIX}{local}.js?spec={:016x}",
        fnv1a(&format!(
            "{package}@{version}\0pair\0{kind}\0{}\0{local}",
            package_relative(path)
        ))
    )
}

fn package_relative(path: &Path) -> String {
    path.ancestors()
        .skip(1)
        .find(|dir| dir.join("package.json").is_file())
        .and_then(|dir| path.strip_prefix(dir).ok())
        .unwrap_or(path)
        .to_string_lossy()
        .replace('\\', "/")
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
) -> Result<Patched, String> {
    let source = read_source(path).map_err(|error| error.to_string())?;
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
    let mut presence = None;
    match kind {
        CopyKind::Root => {
            let (children, provider) = root_children(arrow, context_hook, &named_imports(program))?;
            edits.extend(children);
            if let Some(source) = provider {
                presence = Some(
                    resolve_import(loader, source, dir).map_err(|diagnostic| diagnostic.message)?,
                );
            }
        }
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
    let (code, map) = sourcemap::apply(&source, path, &edits);
    Ok(Patched {
        code,
        map,
        presence,
    })
}

#[derive(Clone)]
enum Callee {
    Name(String, String),
    Member(String, String, String),
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum LevelValue {
    Api,
    Presence,
}

#[derive(Clone)]
struct Level {
    callee: Callee,
    provider: bool,
    value: Option<LevelValue>,
}

#[derive(Clone)]
struct RootHook {
    module: HookModule,
    modules: Vec<HookModule>,
    levels: Vec<Level>,
    presence: Option<String>,
    forwards_ref: bool,
}

#[derive(Default)]
struct RootHooks {
    hooks: HashMap<String, Option<RootHook>>,
    flows: HashMap<String, Option<UseFlow>>,
    specs: HashMap<String, Spec>,
}

fn root_hook(
    loader: &MachineLoader,
    path: &Path,
    local: &str,
    context_hook: &str,
    id: String,
    replaced: Option<(&Path, &str)>,
) -> Result<RootHook, String> {
    let source = read_source(path).map_err(|error| error.to_string())?;
    if source.contains("zag$") {
        return Err(format!("{} already uses zag$ names", path.display()));
    }
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return Err(format!("{} does not parse", path.display()));
    }
    let program = &parsed.program;
    let imports = named_imports(program);
    let dir = path.parent().unwrap_or(Path::new("."));
    let resolve =
        |source: &str| resolve_import(loader, source, dir).map_err(|diagnostic| diagnostic.message);
    let arrow = component(program, local).ok_or_else(|| format!("{local} is not a component"))?;
    let (props, reference) = match arrow.params.items.as_slice() {
        [props] => (props, None),
        [props, reference] => (props, Some(reference)),
        _ => return Err(format!("{local} does not take (props[, ref])")),
    };
    if arrow.params.rest.is_some()
        || props.initializer.is_some()
        || reference.is_some_and(|reference| reference.initializer.is_some())
        || binding_name(&props.pattern).is_none()
        || reference.is_some_and(|reference| binding_name(&reference.pattern).is_none())
    {
        return Err(format!("{local} has a pattern or default parameter"));
    }
    let body = arrow
        .body
        .as_function_body()
        .ok_or_else(|| format!("{local} has an expression body"))?;
    let Some(Statement::ReturnStatement(ret)) = body.statements.last() else {
        return Err(format!("{local} does not end with a return"));
    };
    let returns = body
        .statements
        .iter()
        .filter(|statement| matches!(statement, Statement::ReturnStatement(_)))
        .count();
    if returns != 1 {
        return Err(format!("{local} has more than one return"));
    }
    let returned = ret
        .argument
        .as_ref()
        .ok_or_else(|| format!("{local} returns nothing"))?;
    let provider = provider_name(context_hook)
        .ok_or_else(|| format!("{context_hook} is not named use<Name>Context"))?;
    let mut level = jsx_call(returned).ok_or("the root does not return jsx()")?;
    let mut levels = Vec::new();
    let mut objects = Vec::new();
    let mut api = None;
    let mut presence = None;
    loop {
        let (callee, props) = level;
        let callee = match callee {
            Expression::Identifier(id) => {
                let (from, imported) = imports
                    .get(id.name.as_str())
                    .ok_or_else(|| format!("{} is not imported by name", id.name))?;
                Callee::Name(resolve(from)?, (*imported).to_string())
            }
            Expression::StaticMemberExpression(member) => {
                let object = identifier_name(&member.object).ok_or("the element tag is nested")?;
                let (from, imported) = imports
                    .get(object)
                    .ok_or_else(|| format!("{object} is not imported by name"))?;
                Callee::Member(
                    resolve(from)?,
                    (*imported).to_string(),
                    member.property.name.to_string(),
                )
            }
            _ => return Err("an element tag is not a name".to_string()),
        };
        let mut next = None;
        let mut entries = Vec::new();
        let mut value = None;
        for property in &props.properties {
            if let ObjectPropertyKind::ObjectProperty(property) = property {
                match property.key.static_name().as_deref() {
                    Some("children") => {
                        next = Some(&property.value);
                        continue;
                    }
                    Some("value") => value = identifier_name(&property.value),
                    _ => {}
                }
            }
            entries.push(property.span().source_text(&source).to_string());
        }
        let imported = match &callee {
            Callee::Name(_, imported) => Some(imported.as_str()),
            Callee::Member(..) => None,
        };
        let provider_level = imported.is_some_and(|name| name.ends_with("Provider"))
            && entries.len() == 1
            && value.is_some();
        if levels.is_empty() {
            if imported != Some(provider.as_str()) || !provider_level {
                return Err(format!("the root does not render {provider} first"));
            }
            api = value;
        }
        if imported == Some("PresenceProvider") && provider_level {
            presence = value.map(|value| (value, callee.clone()));
        }
        let value = match value {
            Some(value) if provider_level && Some(value) == api => Some(LevelValue::Api),
            Some(value)
                if provider_level && presence.as_ref().is_some_and(|(name, _)| *name == value) =>
            {
                Some(LevelValue::Presence)
            }
            _ => None,
        };
        levels.push(Level {
            callee,
            provider: provider_level,
            value,
        });
        objects.push(object(entries.into_iter()));
        match next {
            None => break,
            Some(children) => match jsx_call(children) {
                Some(inner) => level = inner,
                None if identifier_name(children).is_some() => break,
                None => return Err("the innermost children are not a name".to_string()),
            },
        }
    }
    let api = api.ok_or("the root provider has no value")?;
    let mut edits = vec![Edit {
        span: Span::empty(body.span.start + 1),
        text: "\n\t\"use no memo\";".to_string(),
    }];
    for statement in &program.body {
        if let Statement::ImportDeclaration(declaration) = statement {
            let mut resolved = resolve(&declaration.source.value)?;
            if let Some((use_path, id)) = replaced
                && Path::new(&resolved) == use_path
            {
                resolved = id.to_string();
            }
            if resolved != declaration.source.value.as_str() {
                edits.push(Edit {
                    span: declaration.source.span,
                    text: js_string(&resolved),
                });
            }
        }
    }
    let wrapper = program.body.iter().find_map(|statement| {
        let Statement::VariableDeclaration(declaration) = statement else {
            return None;
        };
        declaration.declarations.iter().find_map(|declarator| {
            match declarator.init.as_ref()?.without_parentheses() {
                Expression::CallExpression(call) if contains(call.span, arrow.span) => {
                    Some(call.span)
                }
                _ => None,
            }
        })
    });
    if let Some(call) = wrapper {
        edits.push(Edit {
            span: Span::new(call.start, arrow.span.start),
            text: String::new(),
        });
        edits.push(Edit {
            span: Span::new(arrow.span.end, call.end),
            text: String::new(),
        });
    }
    let presence_name = presence.as_ref().map_or("void 0", |(name, _)| *name);
    edits.push(Edit {
        span: ret.span,
        text: format!("return [{api}, {presence_name}, {}];", objects.join(", ")),
    });
    let hook = format!("use{local}");
    let semantic = SemanticBuilder::new()
        .with_build_nodes(true)
        .build(program)
        .semantic;
    let scoping = semantic.scoping();
    let symbol = scoping
        .get_root_binding(local.into())
        .ok_or_else(|| format!("{local} is not a module binding"))?;
    edits.push(Edit {
        span: scoping.symbol_span(symbol),
        text: hook.clone(),
    });
    for reference in scoping.get_resolved_references(symbol) {
        edits.push(Edit {
            span: semantic.nodes().kind(reference.node_id()).span(),
            text: hook.clone(),
        });
    }
    edits.sort_by_key(|edit| (edit.span.start, edit.span.end));
    let (code, map) = sourcemap::apply(&source, path, &edits);
    let presence = match presence {
        Some((_, Callee::Name(path, _))) => Some(path),
        _ => None,
    };
    Ok(RootHook {
        module: HookModule {
            id,
            name: hook,
            code,
            map,
        },
        modules: Vec::new(),
        levels,
        presence,
        forwards_ref: reference.is_some(),
    })
}

fn ark_kit_part(path: &Path, local: &str) -> bool {
    let Ok(source) = read_source(path) else {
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

pub(super) fn component<'p>(
    program: &'p Program<'p>,
    local: &str,
) -> Option<&'p ArrowFunctionExpression<'p>> {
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

type RootChildren<'p> = ([Edit; 2], Option<&'p str>);

fn root_children<'p>(
    arrow: &ArrowFunctionExpression<'_>,
    context_hook: &str,
    imports: &HashMap<&str, (&'p str, &str)>,
) -> Result<RootChildren<'p>, String> {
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
    let (callee, props) = jsx_call(returned).ok_or("the root does not return jsx()")?;
    if !matches!(callee, Expression::Identifier(id) if id.name == provider.as_str()) {
        return Err(format!("the root does not render {provider} first"));
    }
    let value = |props: &ObjectExpression<'_>| {
        props.properties.iter().find_map(|property| match property {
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
    };
    let api = value(props).ok_or_else(|| format!("{provider} has no identifier value"))?;
    let mut presence: Option<(String, &'p str)> = None;
    let mut level = (callee, props);
    loop {
        let (callee, props) = level;
        if let Expression::Identifier(callee) = callee
            && let Some((source, "PresenceProvider")) = imports.get(callee.name.as_str()).copied()
            && let Some(value) = value(props)
        {
            presence = Some((value, source));
        }
        let children = props.properties.iter().find_map(|property| match property {
            ObjectPropertyKind::ObjectProperty(property)
                if property.key.static_name().as_deref() == Some("children") =>
            {
                Some(property)
            }
            _ => None,
        });
        let edit = match children {
            Some(property) => match jsx_call(&property.value) {
                Some(inner) => {
                    level = inner;
                    continue;
                }
                None => Edit {
                    span: property.span,
                    text: format!("children: {CHILDREN}"),
                },
            },
            None => {
                let last = props
                    .properties
                    .last()
                    .ok_or("the innermost element has no props")?;
                Edit {
                    span: Span::empty(last.span().end),
                    text: format!(", children: {CHILDREN}"),
                }
            }
        };
        let args = match &presence {
            Some((presence, _)) => format!("{api}, {presence}"),
            None => api,
        };
        return Ok((
            [children_binding(ret, &args), edit],
            presence.map(|(_, source)| source),
        ));
    }
}

fn children_binding(ret: Span, api: &str) -> Edit {
    Edit {
        span: Span::empty(ret.start),
        text: format!("const {CHILDREN} = {RENDER_PROP}({api});\n\t"),
    }
}

pub(super) fn jsx_call<'e>(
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

enum PartEdit {
    Copy(String),
    Inline(Box<InlinePart>),
}

#[derive(Clone)]
enum Piece {
    Text(String),
    Api,
    Presence,
    Prop(String),
}

#[derive(Clone, Default)]
struct Template(Vec<Piece>);

impl Template {
    fn text(text: &str) -> Self {
        Self(vec![Piece::Text(text.to_string())])
    }

    fn push(mut self, text: &str) -> Self {
        self.0.push(Piece::Text(text.to_string()));
        self
    }

    fn join(mut self, other: Template) -> Self {
        self.0.extend(other.0);
        self
    }

    fn uses_presence(&self) -> bool {
        self.0.iter().any(|piece| matches!(piece, Piece::Presence))
    }

    fn render(&self, api: &str, presence: &str, omitted: &[(String, String)]) -> String {
        self.0
            .iter()
            .map(|piece| match piece {
                Piece::Text(text) => text.clone(),
                Piece::Api => api.to_string(),
                Piece::Presence => presence.to_string(),
                Piece::Prop(name) => match omitted.iter().find(|(omit, _)| omit == name) {
                    Some((_, value))
                        if is_identifier(value)
                            || matches!(value.as_str(), "true" | "false" | "null") =>
                    {
                        value.clone()
                    }
                    Some((_, value)) => format!("({value})"),
                    None => "(void 0)".to_string(),
                },
            })
            .collect()
    }
}

struct Scope<'s> {
    source: &'s str,
    api: &'s str,
    presence: Option<&'s str>,
    presence_hook: Option<&'s str>,
    omit: &'s [String],
    consts: &'s HashMap<String, Template>,
}

impl Scope<'_> {
    fn is_presence(&self, expression: &Expression<'_>) -> bool {
        match expression.without_parentheses() {
            Expression::Identifier(id) => Some(id.name.as_str()) == self.presence,
            Expression::CallExpression(call) => {
                !call.optional
                    && call.arguments.is_empty()
                    && identifier_name(&call.callee).is_some()
                    && identifier_name(&call.callee) == self.presence_hook
            }
            _ => false,
        }
    }

    fn template(&self, expression: &Expression<'_>) -> Option<Template> {
        if self.is_presence(expression) {
            return Some(Template(vec![Piece::Presence]));
        }
        match expression.without_parentheses() {
            Expression::Identifier(id) => {
                let name = id.name.as_str();
                if name == self.api {
                    Some(Template(vec![Piece::Api]))
                } else if self.omit.iter().any(|omit| omit == name) {
                    Some(Template(vec![Piece::Prop(name.to_string())]))
                } else if let Some(template) = self.consts.get(name) {
                    Some(template.clone())
                } else if name == "undefined" {
                    Some(Template::text("(void 0)"))
                } else {
                    None
                }
            }
            Expression::BooleanLiteral(_)
            | Expression::NumericLiteral(_)
            | Expression::StringLiteral(_)
            | Expression::NullLiteral(_) => {
                Some(Template::text(expression.span().source_text(self.source)))
            }
            Expression::StaticMemberExpression(member) if !member.optional => Some(
                self.template(&member.object)?
                    .push(&format!(".{}", member.property.name)),
            ),
            Expression::ComputedMemberExpression(member) if !member.optional => {
                let Expression::StringLiteral(key) = &member.expression else {
                    return None;
                };
                Some(
                    self.template(&member.object)?
                        .push(&format!("[{}]", js_string(&key.value))),
                )
            }
            Expression::UnaryExpression(unary) => {
                let operator = match unary.operator {
                    UnaryOperator::LogicalNot => "!",
                    UnaryOperator::Void => "void ",
                    _ => return None,
                };
                Some(Template::text(operator).join(self.template(&unary.argument)?))
            }
            Expression::ConditionalExpression(conditional) => Some(
                Template::text("(")
                    .join(self.template(&conditional.test)?)
                    .push(" ? ")
                    .join(self.template(&conditional.consequent)?)
                    .push(" : ")
                    .join(self.template(&conditional.alternate)?)
                    .push(")"),
            ),
            Expression::LogicalExpression(logical) => Some(
                Template::text("(")
                    .join(self.template(&logical.left)?)
                    .push(&format!(" {} ", logical.operator.as_str()))
                    .join(self.template(&logical.right)?)
                    .push(")"),
            ),
            _ => None,
        }
    }
}

#[derive(Clone)]
struct InlineShape {
    ark: (String, String),
    merge: (String, String),
    tag: String,
    getter: String,
    state: Option<String>,
    args: Option<Vec<String>>,
    omit: Vec<String>,
    presence: Option<String>,
    unmounted: Vec<String>,
    gate: Option<Template>,
    extras: Vec<(String, Template)>,
}

struct InlinePart {
    shape: InlineShape,
    props: InlineProps,
    omitted: Vec<(String, String)>,
    key: Option<String>,
    reference: Option<String>,
    braces: bool,
}

enum InlineProps {
    Merged {
        args: Option<String>,
        locals: String,
    },
    Split(String),
}

impl InlinePart {
    fn edits(
        &self,
        element: &JSXElement<'_>,
        output: &mut SharedHooks<'_>,
        api: &str,
        presence: &str,
    ) -> Vec<Edit> {
        let ark = output.import(&self.shape.ark.0, &self.shape.ark.1);
        let tag = format!("{ark}.{}", self.shape.tag);
        let unmounted = (!self.shape.unmounted.is_empty()).then(|| {
            let keys: Vec<String> = self
                .shape
                .unmounted
                .iter()
                .map(|key| js_string(key))
                .collect();
            format!("[{}]", keys.join(", "))
        });
        let (open, close) = match (&self.shape.gate, self.braces) {
            (Some(gate), true) => (
                format!("{{{} ? null : ", gate.render(api, presence, &self.omitted)),
                "}",
            ),
            (Some(gate), false) => (
                format!("({} ? null : ", gate.render(api, presence, &self.omitted)),
                ")",
            ),
            (None, _) => (String::new(), ""),
        };
        let mut text = format!("{open}<{tag}");
        if let Some(key) = &self.key {
            text.push_str(&format!(" {key}"));
        }
        let state = match &self.props {
            InlineProps::Merged { args, locals } => {
                let merge = output.import(&self.shape.merge.0, &self.shape.merge.1);
                let args = args.as_deref().unwrap_or("");
                let mut getter = format!("{api}.{}({args})", self.shape.getter);
                if let Some(keys) = &unmounted {
                    let helper = output.module(unmounted_module());
                    getter = format!("{helper}({getter}, {presence}, {keys})");
                }
                text.push_str(&format!(" {{...{merge}({getter}, {locals})}}"));
                self.shape
                    .state
                    .as_ref()
                    .map(|state| format!(" state={{{api}.{state}({args})}}"))
            }
            InlineProps::Split(props) => {
                let helper = output.module(split_part_module(&self.shape.merge.0));
                let keys: Vec<String> = self
                    .shape
                    .args
                    .iter()
                    .flatten()
                    .map(|key| js_string(key))
                    .collect();
                let state = self
                    .shape
                    .state
                    .as_deref()
                    .map_or_else(|| "undefined".to_string(), js_string);
                let presence = match &unmounted {
                    Some(unmounted) => format!(", {presence}, {unmounted}"),
                    None => String::new(),
                };
                text.push_str(&format!(
                    " {{...{helper}({api}, {}, {state}, [{}], {props}{presence})}}",
                    js_string(&self.shape.getter),
                    keys.join(", ")
                ));
                None
            }
        };
        for (name, template) in &self.shape.extras {
            text.push_str(&format!(
                " {name}={{{}}}",
                template.render(api, presence, &self.omitted)
            ));
        }
        if let Some(reference) = &self.reference {
            text.push_str(&format!(" {reference}"));
        }
        if let Some(state) = state {
            text.push_str(&state);
        }
        let mut edits = vec![];
        match &element.closing_element {
            Some(closing) => {
                text.push('>');
                edits.push(Edit {
                    span: element.opening_element.span,
                    text,
                });
                edits.push(Edit {
                    span: closing.span,
                    text: format!("</{tag}>{close}"),
                });
            }
            None => {
                text.push_str(&format!(" />{close}"));
                edits.push(Edit {
                    span: element.opening_element.span,
                    text,
                });
            }
        }
        edits
    }
}

const SPLIT_PART: &str = "splitPartProps";
const UNMOUNTED: &str = "unmountedProps";

fn split_part_module(merge: &str) -> HookModule {
    let id = format!(
        "{HOOK_MODULE_PREFIX}{SPLIT_PART}.js?spec={:016x}",
        fnv1a(&format!("{SPLIT_PART}\0{merge}"))
    );
    let code = format!(
        "import {{ mergeProps }} from {};\n\nexport function {SPLIT_PART}(api, getter, state, keys, props, presence, unmounted) {{\n\tconst target = {{}};\n\tconst rest = {{ ...props }};\n\tfor (let i = 0; i < keys.length; i++) {{\n\t\tconst key = keys[i];\n\t\tconst value = rest[key];\n\t\tif (value !== void 0) target[key] = value;\n\t\tdelete rest[key];\n\t}}\n\tlet raw = api[getter](target);\n\tif (unmounted !== void 0) {{\n\t\tconst blanked = {{ ...raw }};\n\t\tfor (let i = 0; i < unmounted.length; i++) {{\n\t\t\tconst key = unmounted[i];\n\t\t\tblanked[key] = presence.unmounted ? void 0 : raw[key];\n\t\t}}\n\t\traw = blanked;\n\t}}\n\tconst merged = mergeProps(raw, rest);\n\treturn state === void 0 ? merged : {{ ...merged, state: api[state](target) }};\n}}\n",
        js_string(merge)
    );
    virtual_module(id, SPLIT_PART, &code)
}

fn unmounted_module() -> HookModule {
    let id = format!(
        "{HOOK_MODULE_PREFIX}{UNMOUNTED}.js?spec={:016x}",
        fnv1a(UNMOUNTED)
    );
    let code = format!(
        "export function {UNMOUNTED}(props, presence, keys) {{\n\tconst result = {{ ...props }};\n\tfor (let i = 0; i < keys.length; i++) {{\n\t\tconst key = keys[i];\n\t\tresult[key] = presence.unmounted ? void 0 : props[key];\n\t}}\n\treturn result;\n}}\n"
    );
    virtual_module(id, UNMOUNTED, &code)
}

fn virtual_module(id: String, name: &str, code: &str) -> HookModule {
    let path = id.split('?').next().unwrap_or(&id).to_string();
    let (code, map) = sourcemap::apply(code, Path::new(&path), &[]);
    HookModule {
        id,
        name: name.to_string(),
        code,
        map,
    }
}

fn is_literal(expression: &Expression<'_>) -> bool {
    match expression.without_parentheses() {
        Expression::StringLiteral(_)
        | Expression::NumericLiteral(_)
        | Expression::BooleanLiteral(_)
        | Expression::NullLiteral(_) => true,
        Expression::TemplateLiteral(template) => template.expressions.is_empty(),
        _ => false,
    }
}

pub(super) fn property_key(name: &str) -> String {
    if is_identifier(name) {
        name.to_string()
    } else {
        js_string(name)
    }
}

fn object(entries: impl Iterator<Item = String>) -> String {
    let entries: Vec<String> = entries.collect();
    if entries.is_empty() {
        "{}".to_string()
    } else {
        format!("{{ {} }}", entries.join(", "))
    }
}

pub(super) fn single_const<'p>(
    statement: &'p Statement<'p>,
) -> Option<(&'p BindingPattern<'p>, &'p Expression<'p>)> {
    let Statement::VariableDeclaration(declaration) = statement else {
        return None;
    };
    match declaration.declarations.as_slice() {
        [declarator] if declaration.kind.is_const() => {
            Some((&declarator.id, declarator.init.as_ref()?))
        }
        _ => None,
    }
}

pub(super) fn identifier_name<'p>(expression: &'p Expression<'p>) -> Option<&'p str> {
    match expression {
        Expression::Identifier(id) => Some(id.name.as_str()),
        _ => None,
    }
}

pub(super) fn binding_name<'p>(pattern: &'p BindingPattern<'p>) -> Option<&'p str> {
    match pattern {
        BindingPattern::BindingIdentifier(id) => Some(id.name.as_str()),
        _ => None,
    }
}

fn api_call<'p>(call: &'p CallExpression<'p>, api: &str, args: Option<&str>) -> Option<&'p str> {
    let Expression::StaticMemberExpression(member) = &call.callee else {
        return None;
    };
    if identifier_name(&member.object)? != api {
        return None;
    }
    let matches = match (call.arguments.as_slice(), args) {
        ([], None) => true,
        ([Argument::Identifier(id)], Some(args)) => id.name == args,
        _ => false,
    };
    matches.then_some(member.property.name.as_str())
}

fn returns_null(statement: &Statement<'_>) -> bool {
    match statement {
        Statement::ReturnStatement(ret) => matches!(
            ret.argument.as_ref().map(Expression::without_parentheses),
            Some(Expression::NullLiteral(_))
        ),
        Statement::BlockStatement(block) => {
            matches!(block.body.as_slice(), [only] if returns_null(only))
        }
        _ => false,
    }
}

fn destructure_props(statement: &Statement<'_>, props: &str) -> Option<(Vec<String>, String)> {
    let (pattern, init) = single_const(statement)?;
    if identifier_name(init)? != props {
        return None;
    }
    let BindingPattern::ObjectPattern(pattern) = pattern else {
        return None;
    };
    let rest = binding_name(&pattern.rest.as_ref()?.argument)?.to_string();
    let keys = pattern
        .properties
        .iter()
        .map(|property| {
            let key = property.key.static_name()?;
            (!property.computed && binding_name(&property.value)? == key).then(|| key.to_string())
        })
        .collect::<Option<Vec<String>>>()?;
    Some((keys, rest))
}

fn unmounted_keys(
    object: &ObjectExpression<'_>,
    raw: &str,
    scope: &Scope<'_>,
) -> Option<Vec<String>> {
    let [ObjectPropertyKind::SpreadProperty(spread), overrides @ ..] = object.properties.as_slice()
    else {
        return None;
    };
    if identifier_name(&spread.argument)? != raw || overrides.is_empty() {
        return None;
    }
    overrides
        .iter()
        .map(|property| {
            let ObjectPropertyKind::ObjectProperty(property) = property else {
                return None;
            };
            if property.computed || property.method || property.shorthand {
                return None;
            }
            let key = property.key.static_name()?.to_string();
            let Expression::ConditionalExpression(conditional) = &property.value else {
                return None;
            };
            let Expression::StaticMemberExpression(test) = conditional.test.without_parentheses()
            else {
                return None;
            };
            if test.optional || test.property.name != "unmounted" || !scope.is_presence(&test.object)
            {
                return None;
            }
            let blank = match conditional.consequent.without_parentheses() {
                Expression::UnaryExpression(unary) => {
                    unary.operator == UnaryOperator::Void
                        && matches!(unary.argument, Expression::NumericLiteral(_))
                }
                Expression::Identifier(id) => id.name == "undefined",
                _ => false,
            };
            let kept = match conditional.alternate.without_parentheses() {
                Expression::ComputedMemberExpression(member) => {
                    !member.optional
                        && identifier_name(&member.object) == Some(raw)
                        && matches!(&member.expression, Expression::StringLiteral(name) if name.value == key.as_str())
                }
                Expression::StaticMemberExpression(member) => {
                    !member.optional
                        && identifier_name(&member.object) == Some(raw)
                        && member.property.name == key.as_str()
                }
                _ => false,
            };
            (blank && kept).then_some(key)
        })
        .collect()
}

fn inline_shape(
    loader: &MachineLoader,
    path: &Path,
    local: &str,
    context_hook: &str,
) -> Option<InlineShape> {
    let source = read_source(path).ok()?;
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return None;
    }
    let program = &parsed.program;
    let imports = named_imports(program);
    let arrow = component(program, local)?;
    let [props, reference] = arrow.params.items.as_slice() else {
        return None;
    };
    if arrow.params.rest.is_some() || props.initializer.is_some() || reference.initializer.is_some()
    {
        return None;
    }
    let props = binding_name(&props.pattern)?;
    let reference = binding_name(&reference.pattern)?;
    let statements = arrow.body.as_function_body()?.statements.as_slice();
    let (returned, mut body) = statements.split_last()?;
    let mut split = None;
    let mut omit = Vec::new();
    let mut locals = props.to_string();
    if let Some((first, rest)) = body.split_first() {
        if let Some(found) = split_props(program, &imports, first, props) {
            locals = found.1.clone();
            split = Some(found);
            body = rest;
        } else if let Some((keys, rest_name)) = destructure_props(first, props) {
            omit = keys;
            locals = rest_name;
            body = rest;
        }
    }
    let target = split.as_ref().map(|(target, _, _)| target.as_str());
    let presence_hook = imports
        .iter()
        .find(|(_, (_, imported))| *imported == "usePresenceContext")
        .map(|(local, _)| *local);
    let mut api: Option<&str> = None;
    let mut presence: Option<&str> = None;
    let mut raw: Option<(&str, &str)> = None;
    let mut merged: Option<(&str, String, Vec<String>, &str)> = None;
    let mut consts: HashMap<String, Template> = HashMap::new();
    let mut gate = None;
    for statement in body {
        let scope = |api| Scope {
            source: &source,
            api,
            presence,
            presence_hook,
            omit: &omit,
            consts: &consts,
        };
        if let Statement::IfStatement(condition) = statement {
            if gate.is_some()
                || condition.alternate.is_some()
                || !returns_null(&condition.consequent)
            {
                return None;
            }
            gate = Some(scope(api?).template(&condition.test)?);
            continue;
        }
        let (pattern, init) = single_const(statement)?;
        let name = binding_name(pattern)?;
        let Some(api_name) = api else {
            let Expression::CallExpression(call) = init else {
                return None;
            };
            if identifier_name(&call.callee)? != context_hook || !call.arguments.is_empty() {
                return None;
            }
            api = Some(name);
            continue;
        };
        if let Expression::CallExpression(call) = init {
            if presence.is_none() && scope(api_name).is_presence(init) {
                presence = Some(name);
                continue;
            }
            if raw.is_none()
                && merged.is_none()
                && let Some(getter) = api_call(call, api_name, target)
            {
                raw = Some((name, getter));
                continue;
            }
            if merged.is_none()
                && let Some(callee) = identifier_name(&call.callee)
                && imports.get(callee) == Some(&("@zag-js/react", "mergeProps"))
            {
                let [first, Argument::Identifier(rest)] = call.arguments.as_slice() else {
                    return None;
                };
                if rest.name != locals.as_str() {
                    return None;
                }
                let (getter, unmounted) = match first {
                    Argument::CallExpression(getter) if raw.is_none() => {
                        (api_call(getter, api_name, target)?.to_string(), Vec::new())
                    }
                    Argument::Identifier(id) if raw.is_some_and(|(raw, _)| raw == id.name) => {
                        (raw?.1.to_string(), Vec::new())
                    }
                    Argument::ObjectExpression(object) => {
                        let (raw, getter) = raw?;
                        (
                            getter.to_string(),
                            unmounted_keys(object, raw, &scope(api_name))?,
                        )
                    }
                    _ => return None,
                };
                merged = Some((name, getter, unmounted, callee));
                continue;
            }
        }
        let template = scope(api_name).template(init)?;
        consts.insert(name.to_string(), template);
    }
    let api = api?;
    let (merged, getter, unmounted, merge_local) = merged?;
    let Statement::ReturnStatement(ret) = returned else {
        return None;
    };
    let (callee, jsx_props) = jsx_call(ret.argument.as_ref()?)?;
    let Expression::StaticMemberExpression(element) = callee else {
        return None;
    };
    let ark_local = identifier_name(&element.object)?;
    let (ark_source, ark_imported) = *imports.get(ark_local)?;
    if ark_imported != "ark" {
        return None;
    }
    let [ObjectPropertyKind::SpreadProperty(spread), properties @ ..] =
        jsx_props.properties.as_slice()
    else {
        return None;
    };
    if identifier_name(&spread.argument)? != merged {
        return None;
    }
    let scope = Scope {
        source: &source,
        api,
        presence,
        presence_hook,
        omit: &omit,
        consts: &consts,
    };
    let mut state = None;
    let mut has_ref = false;
    let mut extras = Vec::new();
    for property in properties {
        let ObjectPropertyKind::ObjectProperty(property) = property else {
            return None;
        };
        if property.computed || property.method {
            return None;
        }
        let key = property.key.static_name()?;
        match key.as_ref() {
            "ref" if !has_ref && identifier_name(&property.value) == Some(reference) => {
                has_ref = true;
            }
            "state" if state.is_none() => {
                let Expression::CallExpression(call) = &property.value else {
                    return None;
                };
                state = Some(api_call(call, api, target)?.to_string());
            }
            "key" | "ref" | "state" | "children" => return None,
            name if is_identifier(name) || name.contains('-') => {
                if extras.iter().any(|(extra, _)| extra == name) {
                    return None;
                }
                extras.push((name.to_string(), scope.template(&property.value)?));
            }
            _ => return None,
        }
    }
    if !has_ref {
        return None;
    }
    let dir = path.parent().unwrap_or(Path::new("."));
    let needs_presence = !unmounted.is_empty()
        || gate.as_ref().is_some_and(Template::uses_presence)
        || extras.iter().any(|(_, template)| template.uses_presence());
    let presence = if needs_presence {
        let (presence_source, _) = *imports.get(presence_hook?)?;
        Some(resolve_import(loader, presence_source, dir).ok()?)
    } else {
        None
    };
    let (merge_source, merge_imported) = *imports.get(merge_local)?;
    let ark = resolve_import(loader, ark_source, dir).ok()?;
    let merge = resolve_import(loader, merge_source, dir).ok()?;
    Some(InlineShape {
        ark: (ark, ark_imported.to_string()),
        merge: (merge, merge_imported.to_string()),
        tag: element.property.name.to_string(),
        getter,
        state,
        args: split.map(|(_, _, keys)| keys),
        omit,
        presence,
        unmounted,
        gate,
        extras,
    })
}

fn split_props(
    program: &Program<'_>,
    imports: &HashMap<&str, (&str, &str)>,
    statement: &Statement<'_>,
    props: &str,
) -> Option<(String, String, Vec<String>)> {
    let (pattern, init) = single_const(statement)?;
    let BindingPattern::ArrayPattern(pattern) = pattern else {
        return None;
    };
    let [Some(target), Some(rest)] = pattern.elements.as_slice() else {
        return None;
    };
    if pattern.rest.is_some() {
        return None;
    }
    let target = binding_name(target)?.to_string();
    let rest = binding_name(rest)?.to_string();
    let Expression::CallExpression(call) = init else {
        return None;
    };
    let splitter = identifier_name(&call.callee)?;
    if !created_splitter(program, imports, splitter) {
        return None;
    }
    let [
        Argument::Identifier(source),
        Argument::ArrayExpression(keys),
    ] = call.arguments.as_slice()
    else {
        return None;
    };
    if source.name != props {
        return None;
    }
    let keys = keys
        .elements
        .iter()
        .map(|key| match key {
            ArrayExpressionElement::StringLiteral(key) => Some(key.value.to_string()),
            _ => None,
        })
        .collect::<Option<Vec<String>>>()?;
    Some((target, rest, keys))
}

pub(super) fn created_splitter(
    program: &Program<'_>,
    imports: &HashMap<&str, (&str, &str)>,
    splitter: &str,
) -> bool {
    program.body.iter().any(|statement| {
        let Some((BindingPattern::BindingIdentifier(id), Expression::CallExpression(init))) =
            (match statement {
                Statement::VariableDeclaration(declaration) => {
                    match declaration.declarations.as_slice() {
                        [declarator] => declarator.init.as_ref().map(|init| (&declarator.id, init)),
                        _ => None,
                    }
                }
                _ => None,
            })
        else {
            return false;
        };
        id.name == splitter
            && init.arguments.is_empty()
            && identifier_name(&init.callee)
                .and_then(|callee| imports.get(callee))
                .is_some_and(|(_, imported)| *imported == "createSplitProps")
    })
}

#[cfg(test)]
mod tests {
    use std::fs;

    use super::*;

    #[test]
    fn copy_ids_differ_for_same_named_exports_in_different_files() {
        let root = std::env::temp_dir().join(format!("zag-copy-id-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(root.join("tabs")).unwrap();
        fs::create_dir_all(root.join("dialog")).unwrap();
        fs::write(root.join("package.json"), "{}").unwrap();
        let tabs = root.join("tabs/root.tsx");
        let dialog = root.join("dialog/root.tsx");
        let id = |path: &Path, kind| copy_id("@acme/ui", "1.0.0", kind, path, "Root");
        assert_ne!(id(&tabs, CopyKind::Root), id(&dialog, CopyKind::Root));
        assert_ne!(id(&tabs, CopyKind::Root), id(&tabs, CopyKind::Part));
        assert_eq!(id(&tabs, CopyKind::Root), id(&tabs, CopyKind::Root));
        let moved = std::env::temp_dir().join(format!("zag-copy-id-moved-{}", std::process::id()));
        let _ = fs::remove_dir_all(&moved);
        fs::create_dir_all(moved.join("tabs")).unwrap();
        fs::write(moved.join("package.json"), "{}").unwrap();
        assert_eq!(
            id(&tabs, CopyKind::Root),
            id(&moved.join("tabs/root.tsx"), CopyKind::Root)
        );
        let _ = fs::remove_dir_all(&root);
        let _ = fs::remove_dir_all(&moved);
    }
}
