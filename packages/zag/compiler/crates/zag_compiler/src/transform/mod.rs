mod escape;
mod inline;
mod pairing;
mod root_spec;
mod shared;
mod sourcemap;
mod specialise;

use std::collections::hash_map::Entry;
use std::collections::{BTreeSet, HashMap, HashSet};
use std::path::{Path, PathBuf};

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
use self::inline::{InlineApi, Use};
use self::shared::SharedHooks;
pub use self::shared::{HOOK_MODULE_PREFIX, HookVariant, hook_module_id};
use self::sourcemap::Edit;
use self::specialise::{EventNames, PropNames};
pub use self::specialise::{Literal, Spec};
use crate::codegen::{GeneratedHook, HookOptions, generate_hook_with};
use crate::cross_file::{ExportMap, Imported, Origin};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::directives::{arrow_opts_out, function_opts_out, module_opts_out};
use crate::ir::{MachineIr, build_machine_ir};
use crate::machine_loader::{LoadedMachine, MachineLoader};
use crate::manifest::ModuleManifests;

pub const ZAG_REACT: &str = "@zag-js/react";
pub const ARK_KIT: &str = "@isbatak/ark-kit/react";
pub const COMPILED_MACHINE_KEY: &str = "useCompiledMachine";
const ZAG_SCOPE: &str = "@zag-js/";
const ISBATAK_ZAG_PREFIX: &str = "@isbatak/zag-";

const CANDIDATE_MARKERS: [&str; 4] = [ZAG_SCOPE, ISBATAK_ZAG_PREFIX, USE_MACHINE, DEFINE_PRIMITIVE];
const USE_MACHINE: &str = "useMachine";
const DEFINE_PRIMITIVE: &str = "definePrimitive";

fn may_pair_through_barrel(source: &str) -> bool {
    let bytes = source.as_bytes();
    let capitalised_tag = bytes
        .windows(2)
        .any(|pair| pair[0] == b'<' && pair[1].is_ascii_uppercase());
    capitalised_tag
        && source.match_indices("from").any(|(index, _)| {
            let rest = source[index + 4..].trim_start();
            rest.starts_with("\".") || rest.starts_with("'.")
        })
}

pub(crate) fn is_machine_package(source: &str) -> bool {
    (source.starts_with(ZAG_SCOPE) && source != ZAG_REACT) || source.starts_with(ISBATAK_ZAG_PREFIX)
}

fn is_boundary(source: &str) -> bool {
    is_machine_package(source) || source == ZAG_REACT || source == ARK_KIT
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
    pub dependencies: Vec<PathBuf>,
}

impl TransformOutput {
    fn unchanged(source: &str, diagnostics: Vec<Diagnostic>) -> Self {
        Self {
            code: source.to_string(),
            map: None,
            diagnostics,
            hooks: Vec::new(),
            dependencies: Vec::new(),
        }
    }

    pub fn changed(&self) -> bool {
        self.map.is_some()
    }
}

pub fn transform(source: &str, path: &Path) -> TransformOutput {
    transform_with(&MachineLoader::new(), source, path)
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TransformOptions {
    pub module_manifest_provider: ModuleManifests,
    pub specialise_min_saving_percent: u8,
}

impl Default for TransformOptions {
    fn default() -> Self {
        Self {
            module_manifest_provider: ModuleManifests::default(),
            specialise_min_saving_percent: DEFAULT_SPECIALISE_MIN_SAVING_PERCENT,
        }
    }
}

pub const DEFAULT_SPECIALISE_MIN_SAVING_PERCENT: u8 = 5;

pub fn transform_with(loader: &MachineLoader, source: &str, path: &Path) -> TransformOutput {
    transform_with_options(loader, &TransformOptions::default(), source, path)
}

pub fn transform_with_options(
    loader: &MachineLoader,
    options: &TransformOptions,
    source: &str,
    path: &Path,
) -> TransformOutput {
    let manifests = &options.module_manifest_provider;
    if !CANDIDATE_MARKERS
        .iter()
        .any(|marker| source.contains(marker))
        && !manifests.mentioned_in(source)
        && !may_pair_through_barrel(source)
    {
        return TransformOutput::unchanged(source, Vec::new());
    }
    let boundary = |specifier: &str| is_boundary(specifier) || manifests.handles(specifier);
    let exports = loader.export_map(&boundary);
    let (mut output, reads) = loader.reading(|| {
        crate::source_reads::recording(|| transform_module(loader, options, &exports, source, path))
    });
    let files: BTreeSet<PathBuf> = exports.files().into_iter().chain(reads).collect();
    output.dependencies = files
        .into_iter()
        .filter(|file| {
            file != path
                && !file
                    .components()
                    .any(|component| component.as_os_str() == "node_modules")
        })
        .collect();
    output
}

fn transform_module(
    loader: &MachineLoader,
    options: &TransformOptions,
    exports: &ExportMap<'_>,
    source: &str,
    path: &Path,
) -> TransformOutput {
    let allocator = Allocator::default();
    let source_type = SourceType::from_path(path).unwrap_or_default();
    let parsed = Parser::new(&allocator, source, source_type).parse();
    if !parsed.diagnostics.is_empty() {
        let diagnostics = parsed
            .diagnostics
            .iter()
            .map(|error| {
                let span = error
                    .labels
                    .iter()
                    .find(|label| label.primary())
                    .or_else(|| error.labels.first())
                    .map(|label| label.span())
                    .unwrap_or_default();
                Diagnostic::new(DiagnosticCode::ParseError, error.to_string(), span)
            })
            .collect();
        return TransformOutput::unchanged(source, diagnostics);
    }
    let program = &parsed.program;
    let semantic = SemanticBuilder::new()
        .with_build_nodes(true)
        .build(program)
        .semantic;
    let from_dir = path.parent().unwrap_or(Path::new("."));
    let bindings = Bindings::collect(
        program,
        (semantic.scoping(), semantic.nodes()),
        exports,
        from_dir,
    );
    let scoping = semantic.scoping();
    let nodes = semantic.nodes();
    let mut diagnostics = Vec::new();
    let mut output = SharedHooks::new(loader, scoping);
    let mut edits = Vec::new();
    let has_sites = !bindings.namespaces.is_empty()
        && (!bindings.use_machine.is_empty() || !bindings.define_primitive.is_empty());
    if has_sites {
        compile_sites(
            Module {
                loader,
                program,
                scoping,
                nodes,
                source,
                from_dir,
                bindings: &bindings,
                min_saving: options.specialise_min_saving_percent,
            },
            &mut output,
            &mut edits,
            &mut diagnostics,
        );
    }
    pairing::Pairing {
        loader,
        options,
        exports,
        program,
        scoping,
        nodes,
        source,
        from_dir,
        opted_out: module_opts_out(program),
    }
    .run(&mut output, &mut edits, &mut diagnostics);
    if edits.is_empty() {
        return TransformOutput::unchanged(source, diagnostics);
    }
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
        dependencies: Vec::new(),
    }
}

struct Module<'s, 'a> {
    loader: &'s MachineLoader,
    program: &'s Program<'a>,
    scoping: &'s Scoping,
    nodes: &'s AstNodes<'a>,
    source: &'a str,
    from_dir: &'s Path,
    bindings: &'s Bindings,
    min_saving: u8,
}

fn compile_sites(
    module: Module<'_, '_>,
    output: &mut SharedHooks<'_>,
    edits: &mut Vec<Edit>,
    diagnostics: &mut Vec<Diagnostic>,
) {
    let Module {
        loader,
        program,
        scoping,
        nodes,
        source,
        from_dir,
        bindings,
        min_saving,
    } = module;
    let finder = SiteFinder {
        scoping,
        nodes,
        bindings,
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
        return;
    }

    let escaping: HashSet<String> = sites
        .iter()
        .filter(|site| matches!(&site.kind, SiteKind::Pair(pair) if pair.escapes))
        .map(|site| site.package.clone())
        .collect();
    let mut hooks: HashMap<HookKey, Option<Prepared>> = HashMap::new();
    let mut specs: HashMap<(String, String), Spec> = HashMap::new();
    let call_site = CallSite {
        scoping,
        nodes,
        source,
    };
    let mut candidates: HashMap<(String, String), Option<(LoadedMachine, inline::InlineHook)>> =
        HashMap::new();
    let mut planned = Vec::new();
    for site in &sites {
        let literals = site.literals();
        let spec = specs
            .entry((site.package.clone(), spec_key(&literals)))
            .or_insert_with(|| {
                effective_spec(
                    loader,
                    bindings.dir(&site.package, from_dir),
                    &site.package,
                    &literals,
                    min_saving,
                )
            })
            .clone();
        let key = spec_key(&spec);
        let fallback = if escaping.contains(&site.package) {
            HookVariant::Service
        } else {
            HookVariant::Api
        };
        let mut variant = match &site.kind {
            SiteKind::Pair(pair) if !pair.escapes && pair.inlinable() => HookVariant::Inline,
            _ => fallback,
        };
        let mut uses = Vec::new();
        if variant == HookVariant::Inline {
            let candidate = candidates
                .entry((site.package.clone(), key.clone()))
                .or_insert_with(|| {
                    let options = HookOptions {
                        expose_service: false,
                    };
                    let dir = bindings.dir(&site.package, from_dir);
                    let (loaded, hook) =
                        compile_hook(loader, dir, &site.package, options, &spec).ok()?;
                    match inline::prepare(&hook) {
                        Ok(inlined) => Some((loaded, inlined)),
                        Err(reason) => {
                            diagnostics.push(not_inlined(site, &reason));
                            None
                        }
                    }
                });
            let checked = match candidate {
                Some((_, inlined)) => call_site.uses(site, &inlined.api),
                None => Err(None),
            };
            match (checked, candidate) {
                (Ok(found), Some((loaded, inlined))) => {
                    uses = found;
                    if let Entry::Vacant(entry) =
                        hooks.entry((site.package.clone(), HookVariant::Inline, key.clone()))
                    {
                        match output.add(&inlined.hook, loaded, HookVariant::Inline, &spec) {
                            Ok((local, index)) => {
                                entry.insert(Some(Prepared {
                                    local,
                                    index,
                                    api: Some(inlined.api.clone()),
                                }));
                            }
                            Err(error) => {
                                diagnostics.push(not_inlined(site, &error.message));
                                variant = fallback;
                            }
                        }
                    }
                }
                (Err(Some(reason)), _) => {
                    diagnostics.push(not_inlined(site, &reason));
                    variant = fallback;
                }
                _ => variant = fallback,
            }
        }
        let prepared = prepare(
            &mut hooks,
            output,
            diagnostics,
            (loader, bindings.dir(&site.package, from_dir)),
            site,
            variant,
            &spec,
        );
        if prepared.is_some() {
            planned.push((site, variant, key, uses));
        }
    }
    for prepared in hooks.values().flatten() {
        if let Some(api) = &prepared.api {
            for global in api.all_globals() {
                output.reserve(&global);
            }
        }
    }
    for (site, variant, key, uses) in planned {
        let Some(Some(prepared)) = hooks.get(&(site.package.clone(), variant, key)) else {
            continue;
        };
        let name = prepared.local.clone();
        match (&site.kind, &prepared.api) {
            (SiteKind::Pair(pair), Some(api)) if variant == HookVariant::Inline => {
                let mut locals = Vec::new();
                let mut renderer = output.renderer(prepared.index, &mut locals, &pair.normalize);
                let mut rendered = call_site.render(&uses, api, &mut renderer);
                rendered.extend(pair.inline_edits(site.span, &name, &locals));
                edits.extend(rendered);
            }
            _ => edits.extend(site.edits(&name, variant == HookVariant::Service)),
        }
        diagnostics.extend(site.api_escapes());
    }
}

type HookKey = (String, HookVariant, String);

fn spec_key(spec: &Spec) -> String {
    spec.iter()
        .map(|(key, literal)| format!("{key}={}", literal.text()))
        .collect::<Vec<_>>()
        .join("\0")
}

fn safe_prop(ir: &MachineIr, key: &str) -> bool {
    match &ir.props {
        None => true,
        Some(props) => {
            props.spread.is_some() && !props.overrides.iter().any(|entry| entry.key == key)
        }
    }
}

fn effective_spec(
    loader: &MachineLoader,
    from_dir: &Path,
    package: &str,
    literals: &Spec,
    min_saving: u8,
) -> Spec {
    if literals.is_empty() {
        return Vec::new();
    }
    let Ok(loaded) = loader.load(from_dir, package) else {
        return Vec::new();
    };
    let Ok(ir) = build_machine_ir(&loaded) else {
        return Vec::new();
    };
    let safe: Spec = literals
        .iter()
        .filter(|(key, _)| safe_prop(&ir, key))
        .cloned()
        .collect();
    if safe.is_empty() {
        return Vec::new();
    }
    let Ok(hook) = generate_hook_with(&loaded, &ir, HookOptions::default()) else {
        return Vec::new();
    };
    let names = PropNames {
        props: &hook.props,
        props_ref: &hook.props_ref,
        events: None,
    };
    let spec = specialise::relevant(&hook.code, &names, &safe).unwrap_or_default();
    if spec.is_empty() {
        return spec;
    }
    let names = PropNames {
        events: Some(EventNames {
            send: &hook.send,
            transition: &hook.transition,
        }),
        ..names
    };
    let pays_off = specialise::specialise(&hook.code, &names, &spec)
        .and_then(|folded| specialise::minified_len(&folded))
        .and_then(|folded| Ok((folded, specialise::minified_len(&hook.code)?)))
        .is_ok_and(|(folded, base)| {
            folded * 100 <= base * (100 - usize::from(min_saving.min(100)))
        });
    if pays_off { spec } else { Vec::new() }
}

struct Prepared {
    local: String,
    index: usize,
    api: Option<InlineApi>,
}

fn prepare<'h>(
    hooks: &'h mut HashMap<HookKey, Option<Prepared>>,
    output: &mut SharedHooks<'_>,
    diagnostics: &mut Vec<Diagnostic>,
    (loader, from_dir): (&MachineLoader, &Path),
    site: &Site,
    variant: HookVariant,
    spec: &Spec,
) -> Option<&'h Prepared> {
    hooks
        .entry((site.package.clone(), variant, spec_key(spec)))
        .or_insert_with(|| {
            let hook_options = HookOptions {
                expose_service: variant == HookVariant::Service,
            };
            let added = compile_hook(loader, from_dir, &site.package, hook_options, spec).and_then(
                |(loaded, hook)| {
                    output
                        .add(&hook, &loaded, variant, spec)
                        .map_err(|error| vec![error])
                },
            );
            match added {
                Ok((local, index)) => Some(Prepared {
                    local,
                    index,
                    api: None,
                }),
                Err(errors) => {
                    diagnostics.extend(errors.into_iter().map(|mut diagnostic| {
                        diagnostic.message = format!("{}: {}", site.package, diagnostic.message);
                        diagnostic.span = site.span;
                        diagnostic
                    }));
                    None
                }
            }
        })
        .as_ref()
}

fn not_inlined(site: &Site, reason: &str) -> Diagnostic {
    Diagnostic::new(
        DiagnosticCode::NotInlined,
        format!(
            "{}: {reason}, so its prop getters stay behind the generated hook",
            site.package
        ),
        site.span,
    )
}

fn compile_hook(
    loader: &MachineLoader,
    from_dir: &Path,
    package: &str,
    options: HookOptions,
    spec: &Spec,
) -> Result<(LoadedMachine, GeneratedHook), Vec<Diagnostic>> {
    let loaded = loader
        .load(from_dir, package)
        .map_err(|error| vec![error])?;
    let ir = build_machine_ir(&loaded)?;
    let mut hook = generate_hook_with(&loaded, &ir, options)?;
    if !spec.is_empty() {
        let names = PropNames {
            props: &hook.props,
            props_ref: &hook.props_ref,
            events: (!options.expose_service).then_some(EventNames {
                send: &hook.send,
                transition: &hook.transition,
            }),
        };
        hook.code = specialise::specialise(&hook.code, &names, spec).map_err(|message| {
            vec![Diagnostic::new(
                DiagnosticCode::Invariant,
                message,
                Span::default(),
            )]
        })?;
    }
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
    dirs: HashMap<String, PathBuf>,
}

impl Bindings {
    fn collect(
        program: &Program<'_>,
        (scoping, nodes): (&Scoping, &AstNodes<'_>),
        exports: &ExportMap<'_>,
        from_dir: &Path,
    ) -> Self {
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
                let symbol = specifier.local().symbol_id();
                let imported = match specifier {
                    ImportDeclarationSpecifier::ImportNamespaceSpecifier(_) => Imported::Namespace,
                    ImportDeclarationSpecifier::ImportDefaultSpecifier(_) => {
                        Imported::Name("default".to_string())
                    }
                    ImportDeclarationSpecifier::ImportSpecifier(named) => {
                        Imported::Name(named.imported.name().to_string())
                    }
                };
                if is_boundary(source) {
                    bindings.add(
                        symbol,
                        &Origin::Package {
                            specifier: source.to_string(),
                            dir: from_dir.to_path_buf(),
                            imported,
                        },
                        exports,
                    );
                    continue;
                }
                let wanted = match &imported {
                    Imported::Name(name) => {
                        name == USE_MACHINE
                            || name == DEFINE_PRIMITIVE
                            || used_as_machine_module(scoping, nodes, symbol)
                    }
                    Imported::Namespace => used_as_machine_module(scoping, nodes, symbol),
                };
                if wanted && let Some(origin) = exports.import(from_dir, source, &imported) {
                    bindings.add(symbol, &origin, exports);
                }
            }
        }
        bindings
    }

    fn add(&mut self, symbol: SymbolId, origin: &Origin, exports: &ExportMap<'_>) {
        let Origin::Package {
            specifier,
            dir,
            imported,
        } = origin
        else {
            if let Some((specifier, dir)) = machine_module(origin, exports) {
                self.namespace(symbol, specifier, dir);
            }
            return;
        };
        match imported {
            Imported::Namespace if is_machine_package(specifier) => {
                self.namespace(symbol, specifier.clone(), dir.clone());
            }
            Imported::Name(name) if specifier == ZAG_REACT && name == USE_MACHINE => {
                self.use_machine.insert(symbol);
            }
            Imported::Name(name) if specifier == ARK_KIT && name == DEFINE_PRIMITIVE => {
                self.define_primitive.insert(symbol);
            }
            _ => {}
        }
    }

    fn namespace(&mut self, symbol: SymbolId, specifier: String, dir: PathBuf) {
        self.dirs.entry(specifier.clone()).or_insert(dir);
        self.namespaces.insert(symbol, specifier);
    }

    fn dir<'p>(&'p self, package: &str, from_dir: &'p Path) -> &'p Path {
        self.dirs.get(package).map_or(from_dir, PathBuf::as_path)
    }
}

fn machine_module(origin: &Origin, exports: &ExportMap<'_>) -> Option<(String, PathBuf)> {
    let part = |key: &str| match exports.member(origin, key)? {
        Origin::Package {
            specifier,
            dir,
            imported: Imported::Name(name),
        } if name == key && is_machine_package(&specifier) => Some((specifier, dir)),
        _ => None,
    };
    let machine = part("machine")?;
    (part("connect")? == machine).then_some(machine)
}

fn used_as_machine_module(scoping: &Scoping, nodes: &AstNodes<'_>, symbol: SymbolId) -> bool {
    scoping.get_resolved_references(symbol).any(|reference| {
        let node = reference.node_id();
        match nodes.parent_kind(node) {
            AstKind::StaticMemberExpression(member) => {
                matches!(member.property.name.as_str(), "machine" | "connect")
            }
            AstKind::CallExpression(call) => call.callee.span() != nodes.kind(node).span(),
            _ => false,
        }
    })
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
    api_binding: Option<(SymbolId, Span)>,
    literals: Spec,
}

enum PrimitiveSite {
    Object { last_property: u32 },
    Namespace { argument: Span, namespace: String },
}

impl Site {
    fn literals(&self) -> Spec {
        match &self.kind {
            SiteKind::Pair(pair) => pair.literals.clone(),
            SiteKind::Primitive(_) => Vec::new(),
        }
    }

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
    fn inlinable(&self) -> bool {
        self.api_escapes.is_empty() && self.api_binding.is_some()
    }

    fn inline_edits(&self, span: Span, hook: &str, locals: &[(String, String)]) -> Vec<Edit> {
        let mut edits = self.edits(span, hook, false);
        edits.retain(|edit| edit.span != self.connect);
        let fields: Vec<String> = locals
            .iter()
            .map(|(field, local)| {
                if field == local {
                    local.clone()
                } else {
                    format!("{field}: {local}")
                }
            })
            .collect();
        if let Some((_, declarator)) = self.api_binding {
            let pattern = if fields.is_empty() {
                "{}".to_string()
            } else {
                format!("{{ {} }}", fields.join(", "))
            };
            edits.push(Edit {
                span: declarator,
                text: format!("{pattern} = {}", self.service),
            });
        }
        edits
    }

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
                api_binding: self.api_binding(connect),
                literals: call
                    .arguments
                    .get(1)
                    .and_then(Argument::as_expression)
                    .map(literal_props)
                    .unwrap_or_default(),
            }),
        })
    }

    fn api_binding(&self, connect: &ConnectCall<'a>) -> Option<(SymbolId, Span)> {
        let AstKind::VariableDeclarator(declarator) = self.nodes.parent_kind(connect.node) else {
            return None;
        };
        if declarator.init.as_ref().map(GetSpan::span) != Some(connect.call.span) {
            return None;
        }
        let AstKind::VariableDeclaration(declaration) =
            self.nodes.parent_kind(declarator.node_id())
        else {
            return None;
        };
        if declaration.kind != VariableDeclarationKind::Const {
            return None;
        }
        match &declarator.id {
            BindingPattern::BindingIdentifier(id) => Some((id.symbol_id(), declarator.span)),
            _ => None,
        }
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

struct ApiUse {
    span: Span,
    member: String,
    args: Option<Vec<Span>>,
}

struct CallSite<'s, 'a> {
    scoping: &'s Scoping,
    nodes: &'s AstNodes<'a>,
    source: &'a str,
}

impl CallSite<'_, '_> {
    fn uses(&self, site: &Site, api: &InlineApi) -> Result<Vec<ApiUse>, Option<String>> {
        let SiteKind::Pair(pair) = &site.kind else {
            return Err(None);
        };
        let Some((symbol, _)) = pair.api_binding else {
            return Err(None);
        };
        let mut uses = Vec::new();
        for &reference in self.scoping.get_resolved_reference_ids(symbol) {
            let reference = self.scoping.get_reference(reference);
            if !reference.is_value() {
                continue;
            }
            let (_, member_node) = self.outermost(reference.node_id());
            let AstKind::StaticMemberExpression(member) = self.nodes.kind(member_node) else {
                return Err(Some("api is used as a value".to_string()));
            };
            let name = member.property.name.to_string();
            let (outer, parent) = self.outermost(member_node);
            let outer_span = self.nodes.kind(outer).span();
            let found = match self.nodes.kind(parent) {
                AstKind::CallExpression(call) if call.callee.span() == outer_span => {
                    if call.arguments.iter().any(Argument::is_spread) {
                        return Err(Some(format!("api.{name}() is called with a spread")));
                    }
                    ApiUse {
                        span: call.span,
                        member: name,
                        args: Some(call.arguments.iter().map(GetSpan::span).collect()),
                    }
                }
                AstKind::NewExpression(_) => {
                    return Err(Some(format!("api.{name} is called with new")));
                }
                _ => ApiUse {
                    span: member.span,
                    member: name,
                    args: None,
                },
            };
            let usage = match &found.args {
                Some(args) => Use::Call(vec![String::new(); args.len()]),
                None => Use::Value,
            };
            api.check(&found.member, &usage).map_err(Some)?;
            for global in api.globals(&found.member) {
                if self.scoping.symbol_names().any(|name| name == global) {
                    return Err(Some(format!(
                        "the module declares \"{global}\", which api.{} reads as a global",
                        found.member
                    )));
                }
            }
            uses.push(found);
        }
        let shadowed = self
            .scoping
            .symbol_names()
            .filter(|name| *name == pair.normalize)
            .count()
            > 1;
        if shadowed {
            return Err(Some(format!(
                "the module declares \"{}\" more than once",
                pair.normalize
            )));
        }
        uses.sort_by_key(|found| found.span.start);
        Ok(uses)
    }

    fn render(
        &self,
        uses: &[ApiUse],
        api: &InlineApi,
        renderer: &mut inline::Renderer<'_>,
    ) -> Vec<Edit> {
        top_level(uses, None)
            .map(|found| Edit {
                span: found.span,
                text: self.render_use(found, uses, api, renderer),
            })
            .collect()
    }

    fn render_use(
        &self,
        found: &ApiUse,
        uses: &[ApiUse],
        api: &InlineApi,
        renderer: &mut inline::Renderer<'_>,
    ) -> String {
        let usage = match &found.args {
            Some(args) => Use::Call(
                args.iter()
                    .map(|arg| self.render_range(*arg, uses, api, renderer))
                    .collect(),
            ),
            None => Use::Value,
        };
        match api.member(&found.member) {
            Ok(member) => renderer.render(member, &usage),
            Err(_) => found.span.source_text(self.source).to_string(),
        }
    }

    fn render_range(
        &self,
        span: Span,
        uses: &[ApiUse],
        api: &InlineApi,
        renderer: &mut inline::Renderer<'_>,
    ) -> String {
        let mut out = String::new();
        let mut offset = span.start;
        for found in top_level(uses, Some(span)) {
            out.push_str(Span::new(offset, found.span.start).source_text(self.source));
            out.push_str(&self.render_use(found, uses, api, renderer));
            offset = found.span.end;
        }
        out.push_str(Span::new(offset, span.end).source_text(self.source));
        out
    }

    fn outermost(&self, node: NodeId) -> (NodeId, NodeId) {
        let mut subject = node;
        loop {
            let parent = self.nodes.parent_id(subject);
            match self.nodes.kind(parent) {
                AstKind::ParenthesizedExpression(_)
                | AstKind::TSAsExpression(_)
                | AstKind::TSSatisfiesExpression(_)
                | AstKind::TSNonNullExpression(_)
                | AstKind::TSTypeAssertion(_)
                | AstKind::TSInstantiationExpression(_)
                    if parent != subject =>
                {
                    subject = parent;
                }
                _ => return (subject, parent),
            }
        }
    }
}

fn contains(outer: Span, inner: Span) -> bool {
    outer.start <= inner.start && inner.end <= outer.end && outer != inner
}

fn top_level(uses: &[ApiUse], within: Option<Span>) -> impl Iterator<Item = &ApiUse> {
    let inside = move |span: Span| {
        within.is_none_or(|outer| outer.start <= span.start && span.end <= outer.end)
    };
    uses.iter().filter(move |found| {
        inside(found.span)
            && !uses
                .iter()
                .any(|other| inside(other.span) && contains(other.span, found.span))
    })
}

fn literal_props(props: &Expression<'_>) -> Spec {
    let Expression::ObjectExpression(object) = props.without_parentheses() else {
        return Vec::new();
    };
    let mut literals: Vec<(String, Literal)> = Vec::new();
    for property in &object.properties {
        let ObjectPropertyKind::ObjectProperty(property) = property else {
            literals.clear();
            continue;
        };
        let Some(key) = property.key.static_name() else {
            literals.clear();
            continue;
        };
        literals.retain(|(existing, _)| *existing != key);
        if property.kind != PropertyKind::Init || property.method {
            continue;
        }
        if let Some(literal) = Literal::from_expression(&property.value) {
            literals.push((key.to_string(), literal));
        }
    }
    literals.sort_by(|a, b| a.0.cmp(&b.0));
    literals
}
