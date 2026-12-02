mod escape;
mod inline;
mod shared;
mod sourcemap;

use std::collections::{HashMap, HashSet};
use std::fmt;
use std::path::Path;
use std::str::FromStr;

use oxc_allocator::Allocator;
use oxc_ast::AstKind;
use oxc_ast::ast::{
    Argument, BindingPattern, CallExpression, Expression, ImportDeclarationSpecifier,
    ImportOrExportKind, ObjectPropertyKind, Program, PropertyKind, Statement,
    VariableDeclarationKind,
};
use oxc_parser::Parser;
use oxc_semantic::{AstNodes, Scoping, SemanticBuilder};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::node::NodeId;
use oxc_syntax::symbol::SymbolId;

use self::escape::{ApiEscapes, Escape};
use self::inline::{Inliner, import_kind};
use self::shared::SharedHooks;
pub use self::shared::{HOOK_MODULE_PREFIX, hook_module_id};
use self::sourcemap::Edit;
use crate::codegen::module::ImportItem;
use crate::codegen::{GeneratedHook, HookOptions, MemoMode, generate_hook_with};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::directives::{arrow_opts_out, function_opts_out, module_opts_out};
use crate::ir::build_machine_ir;
use crate::machine_loader::{LoadedMachine, MachineLoader};

pub const ZAG_REACT: &str = "@zag-js/react";
pub const ARK_KIT: &str = "@isbatak/ark-kit/react";
pub const COMPILED_MACHINE_KEY: &str = "useCompiledMachine";
const ZAG_SCOPE: &str = "@zag-js/";
const ISBATAK_ZAG_PREFIX: &str = "@isbatak/zag-";

fn is_machine_package(source: &str) -> bool {
    (source.starts_with(ZAG_SCOPE) && source != ZAG_REACT) || source.starts_with(ISBATAK_ZAG_PREFIX)
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum HookStrategy {
    #[default]
    CallSite,
    Shared,
}

impl HookStrategy {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::CallSite => "call-site",
            Self::Shared => "shared",
        }
    }
}

impl fmt::Display for HookStrategy {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct InvalidHookStrategy(pub String);

impl fmt::Display for InvalidHookStrategy {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "invalid hookStrategy \"{}\", expected \"call-site\" or \"shared\"",
            self.0
        )
    }
}

impl std::error::Error for InvalidHookStrategy {}

impl FromStr for HookStrategy {
    type Err = InvalidHookStrategy;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "call-site" => Ok(Self::CallSite),
            "shared" => Ok(Self::Shared),
            other => Err(InvalidHookStrategy(other.to_string())),
        }
    }
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct TransformOptions {
    pub hook_strategy: HookStrategy,
    pub memo: MemoMode,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct HookModule {
    pub id: String,
    pub name: String,
    pub code: String,
    pub map: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TransformOutput {
    pub code: String,
    pub map: Option<String>,
    pub diagnostics: Vec<Diagnostic>,
    pub hooks: Vec<HookModule>,
    pub hook_functions: Vec<String>,
}

impl TransformOutput {
    fn unchanged(source: &str, diagnostics: Vec<Diagnostic>) -> Self {
        Self {
            code: source.to_string(),
            map: None,
            diagnostics,
            hooks: Vec::new(),
            hook_functions: Vec::new(),
        }
    }

    pub fn changed(&self) -> bool {
        self.map.is_some()
    }
}

pub fn transform(source: &str, path: &Path) -> TransformOutput {
    transform_with(&MachineLoader::new(), source, path)
}

pub fn transform_with(loader: &MachineLoader, source: &str, path: &Path) -> TransformOutput {
    transform_with_options(loader, source, path, &TransformOptions::default())
}

pub fn transform_with_options(
    loader: &MachineLoader,
    source: &str,
    path: &Path,
    options: &TransformOptions,
) -> TransformOutput {
    if !source.contains(ZAG_SCOPE) && !source.contains(ISBATAK_ZAG_PREFIX) {
        return TransformOutput::unchanged(source, Vec::new());
    }
    let allocator = Allocator::default();
    let source_type = SourceType::from_path(path).unwrap_or_default();
    let parsed = Parser::new(&allocator, source, source_type).parse();
    if !parsed.diagnostics.is_empty() {
        let diagnostics = parsed
            .diagnostics
            .iter()
            .map(|error| {
                Diagnostic::new(
                    DiagnosticCode::ParseError,
                    error.to_string(),
                    Span::default(),
                )
            })
            .collect();
        return TransformOutput::unchanged(source, diagnostics);
    }
    let program = &parsed.program;
    let semantic = SemanticBuilder::new()
        .with_build_nodes(true)
        .build(program)
        .semantic;
    let bindings = Bindings::collect(program);
    if (bindings.use_machine.is_empty() && bindings.define_primitive.is_empty())
        || bindings.namespaces.is_empty()
    {
        return TransformOutput::unchanged(source, Vec::new());
    }
    let scoping = semantic.scoping();
    let nodes = semantic.nodes();

    let mut diagnostics = Vec::new();
    let finder = SiteFinder {
        scoping,
        nodes,
        bindings: &bindings,
        source,
    };
    let opted_out = module_opts_out(program);
    let mut sites = Vec::new();
    for found in finder.find() {
        match found {
            Ok(site) if opted_out || site.opted_out => diagnostics.push(Diagnostic::new(
                DiagnosticCode::OptedOut,
                format!(
                    "{} call site skipped: \"use no zag\" opts it out",
                    site.package
                ),
                site.span,
            )),
            Ok(site) => sites.push(site),
            Err(diagnostic) => diagnostics.push(diagnostic),
        }
    }
    if sites.is_empty() {
        return TransformOutput::unchanged(source, diagnostics);
    }

    let escaping: HashSet<String> = sites
        .iter()
        .filter(|site| matches!(&site.kind, SiteKind::Pair(pair) if pair.escapes))
        .map(|site| site.package.clone())
        .collect();
    let from_dir = path.parent().unwrap_or(Path::new("."));
    let mut output = HookOutput::new(options.hook_strategy, loader, scoping, &bindings);
    let mut hooks: HashMap<String, Option<String>> = HashMap::new();
    let mut edits = Vec::new();
    for site in &sites {
        let hook = hooks.entry(site.package.clone()).or_insert_with(|| {
            let hook_options = HookOptions {
                expose_service: escaping.contains(&site.package),
                memo: options.memo,
            };
            match compile_hook(loader, from_dir, &site.package, hook_options).and_then(
                |(loaded, hook)| {
                    output
                        .add(&hook, &loaded, hook_options)
                        .map_err(|error| vec![error])
                },
            ) {
                Ok(name) => Some(name),
                Err(errors) => {
                    diagnostics.extend(errors.into_iter().map(|mut diagnostic| {
                        diagnostic.message = format!("{}: {}", site.package, diagnostic.message);
                        diagnostic.span = site.span;
                        diagnostic
                    }));
                    None
                }
            }
        });
        if let Some(name) = hook {
            edits.extend(site.edits(name, escaping.contains(&site.package)));
            diagnostics.extend(site.api_escapes());
        }
    }
    if edits.is_empty() {
        return TransformOutput::unchanged(source, diagnostics);
    }
    let hook_functions = match options.hook_strategy {
        HookStrategy::CallSite => {
            let mut names: Vec<String> = hooks.values().flatten().cloned().collect();
            names.sort();
            names
        }
        HookStrategy::Shared => Vec::new(),
    };
    let (block, hook_modules) = output.finish();
    edits.push(Edit {
        span: Span::empty(insertion_point(program)),
        text: format!("\n{block}\n"),
    });
    edits.sort_by_key(|edit| (edit.span.start, edit.span.end));
    let (code, map) = sourcemap::apply(source, path, &edits);
    TransformOutput {
        code,
        map: Some(map),
        diagnostics,
        hooks: hook_modules,
        hook_functions,
    }
}

enum HookOutput<'l> {
    CallSite(Inliner<'l>),
    Shared(SharedHooks<'l>),
}

impl<'l> HookOutput<'l> {
    fn new(
        strategy: HookStrategy,
        loader: &'l MachineLoader,
        scoping: &Scoping,
        bindings: &Bindings,
    ) -> Self {
        match strategy {
            HookStrategy::CallSite => {
                Self::CallSite(Inliner::new(loader, scoping, bindings.imports.clone()))
            }
            HookStrategy::Shared => Self::Shared(SharedHooks::new(loader, scoping)),
        }
    }

    fn add(
        &mut self,
        hook: &GeneratedHook,
        loaded: &LoadedMachine,
        options: HookOptions,
    ) -> Result<String, Diagnostic> {
        match self {
            Self::CallSite(inliner) => {
                let machine_dir = loaded
                    .machine_module
                    .path
                    .parent()
                    .unwrap_or(Path::new("."));
                inliner.add(hook, machine_dir)
            }
            Self::Shared(shared) => shared.add(hook, loaded, options),
        }
    }

    fn finish(self) -> (String, Vec<HookModule>) {
        match self {
            Self::CallSite(inliner) => (inliner.finish(), Vec::new()),
            Self::Shared(shared) => shared.finish(),
        }
    }
}

fn compile_hook(
    loader: &MachineLoader,
    from_dir: &Path,
    package: &str,
    options: HookOptions,
) -> Result<(LoadedMachine, GeneratedHook), Vec<Diagnostic>> {
    let loaded = loader
        .load(from_dir, package)
        .map_err(|error| vec![error])?;
    let ir = build_machine_ir(&loaded)?;
    let hook = generate_hook_with(&loaded, &ir, options)?;
    Ok((loaded, hook))
}

fn insertion_point(program: &Program<'_>) -> u32 {
    let mut point = program
        .directives
        .last()
        .map(|directive| directive.span.end)
        .or_else(|| program.hashbang.as_ref().map(|hashbang| hashbang.span.end))
        .unwrap_or(0);
    for statement in &program.body {
        match statement {
            Statement::ImportDeclaration(declaration) => point = declaration.span.end,
            _ => break,
        }
    }
    point
}

#[derive(Default)]
struct Bindings {
    namespaces: HashMap<SymbolId, String>,
    use_machine: HashSet<SymbolId>,
    define_primitive: HashSet<SymbolId>,
    imports: Vec<ImportItem>,
}

impl Bindings {
    fn collect(program: &Program<'_>) -> Self {
        let mut bindings = Self::default();
        for statement in &program.body {
            let Statement::ImportDeclaration(declaration) = statement else {
                continue;
            };
            if declaration.import_kind != ImportOrExportKind::Value || declaration.phase.is_some() {
                continue;
            }
            let source = declaration.source.value.as_str();
            for specifier in declaration.specifiers.iter().flatten() {
                if let ImportDeclarationSpecifier::ImportSpecifier(named) = specifier
                    && named.import_kind != ImportOrExportKind::Value
                {
                    continue;
                }
                let local = specifier.local();
                let kind = import_kind(specifier);
                match specifier {
                    ImportDeclarationSpecifier::ImportNamespaceSpecifier(_)
                        if is_machine_package(source) =>
                    {
                        bindings
                            .namespaces
                            .insert(local.symbol_id(), source.to_string());
                    }
                    ImportDeclarationSpecifier::ImportSpecifier(named)
                        if source == ZAG_REACT && named.imported.name() == "useMachine" =>
                    {
                        bindings.use_machine.insert(local.symbol_id());
                    }
                    ImportDeclarationSpecifier::ImportSpecifier(named)
                        if source == ARK_KIT && named.imported.name() == "definePrimitive" =>
                    {
                        bindings.define_primitive.insert(local.symbol_id());
                    }
                    _ => {}
                }
                bindings.imports.push(ImportItem {
                    source: source.to_string(),
                    kind,
                    local: local.name.to_string(),
                });
            }
        }
        bindings
    }
}

struct Site {
    package: String,
    span: Span,
    opted_out: bool,
    kind: SiteKind,
}

enum SiteKind {
    Pair(PairSite),
    Primitive(PrimitiveSite),
}

struct PairSite {
    head: Span,
    tail: Option<Span>,
    connect: Span,
    binding: Span,
    service: String,
    api: String,
    escapes: bool,
    normalize: String,
    api_escapes: Vec<Escape>,
}

enum PrimitiveSite {
    Object { last_property: u32 },
    Namespace { argument: Span, namespace: String },
}

impl Site {
    fn api_escapes(&self) -> Vec<Diagnostic> {
        let SiteKind::Pair(pair) = &self.kind else {
            return Vec::new();
        };
        pair.api_escapes
            .iter()
            .map(|escape| {
                Diagnostic::new(
                    DiagnosticCode::ApiEscape,
                    format!(
                        "{}: {} {}, so it escapes and its prop getters stay behind the generated hook",
                        self.package, escape.subject, escape.reason
                    ),
                    escape.span,
                )
            })
            .collect()
    }

    fn edits(&self, hook: &str, expose_service: bool) -> Vec<Edit> {
        match &self.kind {
            SiteKind::Pair(pair) => pair.edits(self.span, hook, expose_service),
            SiteKind::Primitive(PrimitiveSite::Object { last_property }) => vec![Edit {
                span: Span::empty(*last_property),
                text: format!(", {COMPILED_MACHINE_KEY}: {hook}"),
            }],
            SiteKind::Primitive(PrimitiveSite::Namespace {
                argument,
                namespace,
            }) => vec![Edit {
                span: *argument,
                text: format!("{{ ...{namespace}, {COMPILED_MACHINE_KEY}: {hook} }}"),
            }],
        }
    }
}

impl PairSite {
    fn edits(&self, span: Span, hook: &str, expose_service: bool) -> Vec<Edit> {
        let call = match self.tail {
            Some(tail) => vec![
                Edit {
                    span: self.head,
                    text: format!("{hook}("),
                },
                Edit {
                    span: tail,
                    text: format!(", {})", self.normalize),
                },
            ],
            None => vec![Edit {
                span,
                text: format!("{hook}(undefined, {})", self.normalize),
            }],
        };
        let (binding, connect) = if expose_service {
            (
                Some(Edit {
                    span: self.binding,
                    text: format!("[{}, {}]", self.api, self.service),
                }),
                self.api.clone(),
            )
        } else {
            (None, self.service.clone())
        };
        binding
            .into_iter()
            .chain(call)
            .chain(std::iter::once(Edit {
                span: self.connect,
                text: connect,
            }))
            .collect()
    }
}

struct ConnectCall<'a> {
    node: NodeId,
    call: &'a CallExpression<'a>,
    package: &'a str,
}

struct SiteFinder<'s, 'a> {
    scoping: &'s Scoping,
    nodes: &'s AstNodes<'a>,
    bindings: &'s Bindings,
    source: &'a str,
}

impl<'s, 'a> SiteFinder<'s, 'a> {
    fn find(&self) -> Vec<Result<Site, Diagnostic>> {
        let mut machines = Vec::new();
        let mut connects = Vec::new();
        let mut primitives = Vec::new();
        for node in self.nodes.iter() {
            let AstKind::CallExpression(call) = node.kind() else {
                continue;
            };
            if self
                .symbol(&call.callee)
                .is_some_and(|symbol| self.bindings.define_primitive.contains(&symbol))
            {
                primitives.extend(self.primitive_site(node.id(), call));
            } else if self
                .symbol(&call.callee)
                .is_some_and(|symbol| self.bindings.use_machine.contains(&symbol))
            {
                let package = call
                    .arguments
                    .first()
                    .and_then(Argument::as_expression)
                    .and_then(|machine| self.namespace_member(machine, "machine"));
                if let Some(package) = package {
                    machines.push((node.id(), call, package));
                }
            } else if let Some(package) = self.namespace_member(&call.callee, "connect") {
                connects.push(ConnectCall {
                    node: node.id(),
                    call,
                    package,
                });
            }
        }
        machines
            .into_iter()
            .map(|(node, call, package)| self.site(node, call, package, &connects))
            .chain(primitives)
            .collect()
    }

    fn site(
        &self,
        node: NodeId,
        call: &CallExpression<'a>,
        package: &str,
        connects: &[ConnectCall<'a>],
    ) -> Result<Site, Diagnostic> {
        let unsupported = |what: &str| {
            Diagnostic::unsupported_construct(&format!("{package}: {what}"), call.span)
        };
        if call.arguments.len() > 2 || call.arguments.iter().any(Argument::is_spread) {
            return Err(unsupported(
                "useMachine call with spread or extra arguments",
            ));
        }
        let service = match self.nodes.parent_kind(node) {
            AstKind::VariableDeclarator(declarator)
                if declarator.init.as_ref().map(GetSpan::span) == Some(call.span)
                    && matches!(
                        self.nodes.parent_kind(declarator.node_id()),
                        AstKind::VariableDeclaration(declaration)
                            if declaration.kind == VariableDeclarationKind::Const
                    ) =>
            {
                match &declarator.id {
                    BindingPattern::BindingIdentifier(id) => id,
                    _ => return Err(unsupported("useMachine result that is destructured")),
                }
            }
            _ => {
                return Err(unsupported(
                    "useMachine result that is not assigned to a const",
                ));
            }
        };
        let service_symbol = service.symbol_id();
        let references = self.scoping.get_resolved_reference_ids(service_symbol);
        let connect = connects.iter().find(|connect| {
            connect
                .call
                .arguments
                .first()
                .and_then(Argument::as_expression)
                .and_then(|argument| self.symbol(argument))
                == Some(service_symbol)
        });
        let Some(connect) = connect else {
            return Err(unsupported(&format!(
                "useMachine without a matching connect({}, normalizeProps)",
                service.name
            )));
        };
        if connect.package != package {
            return Err(unsupported(&format!(
                "service \"{}\" passed to the connect of {}",
                service.name, connect.package
            )));
        }
        if connect.call.arguments.len() != 2 || connect.call.optional {
            return Err(unsupported("connect call without exactly two arguments"));
        }
        let function = self.enclosing_function(node);
        if function.is_none() {
            return Err(unsupported("useMachine outside a component or hook"));
        }
        if self.enclosing_function(connect.node) != function {
            return Err(unsupported(
                "connect called in a different function than useMachine",
            ));
        }
        let normalize = connect.call.arguments[1]
            .as_expression()
            .and_then(|argument| match argument {
                Expression::Identifier(id) => Some(id),
                _ => None,
            })
            .filter(|id| {
                self.scoping
                    .get_reference(id.reference_id())
                    .symbol_id()
                    .is_some_and(|symbol| {
                        self.scoping.symbol_scope_id(symbol) == self.scoping.root_scope_id()
                    })
            })
            .ok_or_else(|| {
                unsupported("connect normalize argument that is not a module-level binding")
            })?;

        let (head, tail) = match call.arguments.get(1) {
            Some(props) => {
                let props = props.span();
                (
                    Span::new(call.span.start, props.start),
                    Some(Span::new(props.end, call.span.end)),
                )
            }
            None => (call.span, None),
        };
        Ok(Site {
            package: package.to_string(),
            span: call.span,
            opted_out: self.opted_out(node),
            kind: SiteKind::Pair(PairSite {
                head,
                tail,
                connect: connect.call.span,
                binding: service.span,
                service: service.name.to_string(),
                api: self.fresh(&format!("{}Api", service.name)),
                escapes: references.len() > 1,
                normalize: normalize.name.to_string(),
                api_escapes: ApiEscapes {
                    scoping: self.scoping,
                    nodes: self.nodes,
                    source: self.source,
                }
                .of_connect(connect.node),
            }),
        })
    }

    fn primitive_site(
        &self,
        node: NodeId,
        call: &CallExpression<'a>,
    ) -> Option<Result<Site, Diagnostic>> {
        let unsupported = |what: &str| {
            Some(Err(Diagnostic::unsupported_construct(
                &format!("definePrimitive: {what}"),
                call.span,
            )))
        };
        let site = |package: &str, kind: PrimitiveSite| {
            Some(Ok(Site {
                package: package.to_string(),
                span: call.span,
                opted_out: self.opted_out(node),
                kind: SiteKind::Primitive(kind),
            }))
        };
        let argument = match call.arguments.as_slice() {
            [argument] => argument.as_expression()?,
            _ => return None,
        };
        let object = match argument.without_parentheses() {
            Expression::ObjectExpression(object) => object,
            Expression::Identifier(id) => {
                let package = self.namespace(id)?;
                return site(
                    package,
                    PrimitiveSite::Namespace {
                        argument: argument.span(),
                        namespace: id.name.to_string(),
                    },
                );
            }
            _ => return None,
        };
        let mut machine = None;
        let mut connect = None;
        for property in &object.properties {
            match property {
                ObjectPropertyKind::SpreadProperty(spread) => {
                    if let Expression::Identifier(id) = spread.argument.without_parentheses()
                        && self.namespace(id).is_some()
                    {
                        return unsupported("spread of a machine module");
                    }
                }
                ObjectPropertyKind::ObjectProperty(property) => {
                    match property.key.static_name().as_deref() {
                        Some("machine") if !property.computed => machine = Some(property),
                        Some("connect") if !property.computed => connect = Some(property),
                        Some(COMPILED_MACHINE_KEY) => return None,
                        _ => {}
                    }
                }
            }
        }
        let machine = machine?;
        if machine.kind != PropertyKind::Init || machine.method {
            return unsupported("machine that is not a plain property");
        }
        let Some(package) = self.namespace_member(&machine.value, "machine") else {
            return unsupported("machine that is not `x.machine` of a Zag machine package");
        };
        let connect_package = connect.and_then(|connect| {
            (connect.kind == PropertyKind::Init && !connect.method)
                .then(|| self.namespace_member(&connect.value, "connect"))
                .flatten()
        });
        if connect_package != Some(package) {
            return unsupported(&format!("connect that is not the connect of {package}"));
        }
        site(
            package,
            PrimitiveSite::Object {
                last_property: object.properties.last()?.span().end,
            },
        )
    }

    fn fresh(&self, base: &str) -> String {
        let taken = |name: &str| {
            self.scoping.symbol_names().any(|taken| taken == name)
                || self.scoping.root_unresolved_references().contains_key(name)
        };
        let mut name = base.to_string();
        let mut index = 2;
        while taken(&name) {
            name = format!("{base}{index}");
            index += 1;
        }
        name
    }

    fn namespace(&self, id: &oxc_ast::ast::IdentifierReference<'_>) -> Option<&'s str> {
        self.scoping
            .get_reference(id.reference_id())
            .symbol_id()
            .and_then(|symbol| self.bindings.namespaces.get(&symbol))
            .map(String::as_str)
    }

    fn symbol(&self, expression: &Expression<'_>) -> Option<SymbolId> {
        match expression {
            Expression::Identifier(id) => self.scoping.get_reference(id.reference_id()).symbol_id(),
            _ => None,
        }
    }

    fn namespace_member(&self, expression: &Expression<'_>, property: &str) -> Option<&'s str> {
        let Expression::StaticMemberExpression(member) = expression else {
            return None;
        };
        if member.optional || member.property.name != property {
            return None;
        }
        self.symbol(&member.object)
            .and_then(|symbol| self.bindings.namespaces.get(&symbol))
            .map(String::as_str)
    }

    fn enclosing_function(&self, node: NodeId) -> Option<NodeId> {
        self.nodes
            .ancestors(node)
            .find(|ancestor| {
                matches!(
                    ancestor.kind(),
                    AstKind::Function(_) | AstKind::ArrowFunctionExpression(_)
                )
            })
            .map(|ancestor| ancestor.id())
    }

    fn opted_out(&self, node: NodeId) -> bool {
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
}
