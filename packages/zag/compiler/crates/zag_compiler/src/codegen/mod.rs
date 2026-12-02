mod connect;
pub(crate) mod module;
pub(crate) mod names;
pub(crate) mod rewrite;

use std::collections::{HashMap, HashSet};
use std::fmt::{self, Write as _};
use std::path::Path;
use std::str::FromStr;

use oxc_allocator::Allocator;
use oxc_ast::AstKind;
use oxc_ast::ast::{ArrowFunctionBody, BindingPattern, FormalParameters, FunctionBody, Program};
use oxc_codegen::Codegen;
use oxc_parser::Parser;
use oxc_semantic::{Scoping, SemanticBuilder};
use oxc_span::{SourceType, Span};
use oxc_syntax::symbol::SymbolId;

pub use self::connect::ConnectInput;
use self::connect::ConnectPlan;
use self::module::{ModuleParts, render_imports};
use self::names::{Names, pascal};
use self::rewrite::{
    BindableNames, ComputedName, Param, Phase, RefHelpers, Rewrite, Rewriter, Targets, js_string,
};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::ir::{
    ActionsIr, CleanupIr, EffectIr, EventIr, FunctionIr, GuardIr, InitialState, MachineIr,
    TransitionIr,
};
use crate::machine_loader::LoadedMachine;

const NOT_STARTED: u8 = 0;
const STARTED: u8 = 1;
const STOPPED: u8 = 2;
const INIT_STATE: &str = "__init__";

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GeneratedHook {
    pub name: String,
    pub code: String,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum MemoMode {
    #[default]
    Manual,
    Compiler,
}

impl MemoMode {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Manual => "manual",
            Self::Compiler => "compiler",
        }
    }
}

impl fmt::Display for MemoMode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct InvalidMemoMode(pub String);

impl fmt::Display for InvalidMemoMode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "invalid memo \"{}\", expected \"manual\" or \"compiler\"",
            self.0
        )
    }
}

impl std::error::Error for InvalidMemoMode {}

impl FromStr for MemoMode {
    type Err = InvalidMemoMode;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "manual" => Ok(Self::Manual),
            "compiler" => Ok(Self::Compiler),
            other => Err(InvalidMemoMode(other.to_string())),
        }
    }
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct HookOptions {
    pub expose_service: bool,
    pub memo: MemoMode,
}

pub fn hook_name(package: &str) -> String {
    let last = package.rsplit('/').next().unwrap_or(package);
    format!("use{}Machine", pascal(last))
}

pub fn generate_hook(
    machine: &LoadedMachine,
    ir: &MachineIr,
) -> Result<GeneratedHook, Vec<Diagnostic>> {
    generate_hook_with(machine, ir, HookOptions::default())
}

pub fn generate_hook_with(
    machine: &LoadedMachine,
    ir: &MachineIr,
    options: HookOptions,
) -> Result<GeneratedHook, Vec<Diagnostic>> {
    generate_hook_from_source(
        &machine.machine_module.source,
        &machine.machine_module.path,
        ir,
        &hook_name(&machine.package),
        Some(ConnectInput {
            source: &machine.connect_module.source,
            path: &machine.connect_module.path,
            span: machine.connect,
            expose_service: options.expose_service,
        }),
        options.memo,
    )
}

pub fn generate_hook_from_source(
    source: &str,
    module_path: &Path,
    ir: &MachineIr,
    name: &str,
    connect: Option<ConnectInput<'_>>,
    memo: MemoMode,
) -> Result<GeneratedHook, Vec<Diagnostic>> {
    let allocator = Allocator::default();
    let parsed = parse_module(&allocator, source)?;
    let semantic = SemanticBuilder::new()
        .with_build_nodes(true)
        .build(&parsed.program)
        .semantic;
    let functions = FunctionIndex::new(semantic.nodes());

    let connect_allocator = Allocator::default();
    let connect_parsed = match connect {
        Some(input) => Some((input, parse_module(&connect_allocator, input.source)?)),
        None => None,
    };
    let connect_semantic = connect_parsed.as_ref().map(|(_, parsed)| {
        SemanticBuilder::new()
            .with_build_nodes(true)
            .build(&parsed.program)
            .semantic
    });
    let connect_plan =
        connect_parsed
            .as_ref()
            .zip(connect_semantic.as_ref())
            .map(|((input, _), semantic)| {
                connect::plan(semantic.scoping(), semantic.nodes(), input.span)
            });
    let connect_side = match (&connect_parsed, &connect_semantic, &connect_plan) {
        (Some((input, parsed)), Some(semantic), Some(plan)) => Some(ConnectSide {
            input: *input,
            program: &parsed.program,
            scoping: semantic.scoping(),
            plan,
        }),
        _ => None,
    };

    let mut generator = Generator::new(
        source,
        &parsed.program,
        semantic.scoping(),
        &functions,
        module_path,
        ir,
        name,
        connect_side,
        memo,
    );
    let code = generator.generate();
    if !generator.diagnostics.is_empty() {
        return Err(generator.diagnostics);
    }
    let code = format_module(&code)?;
    Ok(GeneratedHook {
        name: name.to_string(),
        code,
    })
}

fn parse_module<'a>(
    allocator: &'a Allocator,
    source: &'a str,
) -> Result<oxc_parser::ParserReturn<'a>, Vec<Diagnostic>> {
    let parsed = Parser::new(allocator, source, SourceType::mjs()).parse();
    if parsed.diagnostics.is_empty() {
        return Ok(parsed);
    }
    Err(parsed
        .diagnostics
        .iter()
        .map(|error| {
            Diagnostic::new(
                DiagnosticCode::ParseError,
                error.to_string(),
                Span::default(),
            )
        })
        .collect())
}

#[derive(Clone, Copy)]
struct ConnectSide<'g, 'c> {
    input: ConnectInput<'g>,
    program: &'g Program<'c>,
    scoping: &'g Scoping,
    plan: &'g ConnectPlan,
}

fn format_module(code: &str) -> Result<String, Vec<Diagnostic>> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return Err(parsed
            .diagnostics
            .iter()
            .map(|error| {
                Diagnostic::new(
                    DiagnosticCode::Invariant,
                    format!("generated hook does not parse: {error}"),
                    Span::default(),
                )
            })
            .collect());
    }
    Ok(Codegen::new().build(&parsed.program).code)
}

struct FunctionNode<'a> {
    params: &'a FormalParameters<'a>,
    body: Option<&'a FunctionBody<'a>>,
    method: bool,
}

struct FunctionIndex<'a> {
    by_span: HashMap<Span, FunctionNode<'a>>,
}

impl<'a> FunctionIndex<'a> {
    fn new(nodes: &oxc_semantic::AstNodes<'a>) -> Self {
        let mut by_span = HashMap::new();
        for node in nodes.iter() {
            match node.kind() {
                AstKind::Function(function) => {
                    let method = matches!(
                        nodes.parent_kind(node.id()),
                        AstKind::ObjectProperty(property) if property.method
                    );
                    by_span.insert(
                        function.span,
                        FunctionNode {
                            params: &function.params,
                            body: function.body.as_deref(),
                            method,
                        },
                    );
                }
                AstKind::ArrowFunctionExpression(arrow) => {
                    by_span.insert(
                        arrow.span,
                        FunctionNode {
                            params: &arrow.params,
                            body: match &arrow.body {
                                ArrowFunctionBody::FunctionBody(body) => Some(&**body),
                                _ => None,
                            },
                            method: false,
                        },
                    );
                }
                _ => {}
            }
        }
        Self { by_span }
    }
}

struct HookNames {
    hook: String,
    user_props: String,
    create_scope: String,
    reconcile_effects: String,
    machine_props: String,
    scope: String,
    scope_ref: String,
    props: String,
    props_ref: String,
    state: String,
    set_state: String,
    state_ref: String,
    state_initial: String,
    status_ref: String,
    hydrated_ref: String,
    event_ref: String,
    previous_event_ref: String,
    refs: String,
    ref_helpers: RefHelpers,
    replaces: String,
    transition: String,
    transition_ref: String,
    send: String,
    exit_state: String,
    enter_state: String,
    effects_ref: String,
    effects_snapshot: String,
    start_effect: String,
    start_watch_effect: String,
    stop_effects: String,
    start_state_effects: String,
    tracked_ref: String,
    start_machine: String,
    mark_tracked: String,
    reconcile_machine: String,
    track_effects: Vec<String>,
    event: String,
    previous: String,
    initial: String,
    key: String,
    value: String,
    next: String,
    values: String,
    tag: String,
    token: String,
    normalize: String,
    set_context: String,
    service: String,
    service_base: String,
    react: ReactNames,
}

struct ReactNames {
    use_callback: String,
    use_effect: String,
    use_layout_effect: String,
    use_memo: String,
    use_ref: String,
    use_state: String,
    flush_sync: String,
    compact: String,
    is_equal: String,
    get_active_element: String,
    get_document: String,
    is_active_element: String,
}

struct BindableLocal {
    names: BindableNames,
    state: String,
    set_state: String,
    prop: String,
}

struct Generator<'g, 'a, 'c> {
    connect: Option<ConnectSide<'g, 'c>>,
    connect_rewrite: Rewrite,
    source: &'g str,
    program: &'g Program<'a>,
    scoping: &'g Scoping,
    functions: &'g FunctionIndex<'a>,
    module_path: &'g Path,
    ir: &'g MachineIr,
    n: HookNames,
    bindables: Vec<(String, BindableLocal)>,
    functions_by_name: HashMap<String, String>,
    inline_guards: HashMap<Span, String>,
    computed: HashMap<String, ComputedName>,
    takes_event: HashSet<Span>,
    render: Rewrite,
    event: Rewrite,
    spliced: Vec<Span>,
    diagnostics: Vec<Diagnostic>,
    needs_exit_state: bool,
    needs_enter_state: bool,
    needs_start_state_effects: bool,
    memo: MemoMode,
}

impl<'g, 'a, 'c> Generator<'g, 'a, 'c> {
    #[allow(clippy::too_many_arguments)]
    fn new(
        source: &'g str,
        program: &'g Program<'a>,
        scoping: &'g Scoping,
        functions: &'g FunctionIndex<'a>,
        module_path: &'g Path,
        ir: &'g MachineIr,
        hook: &str,
        connect: Option<ConnectSide<'g, 'c>>,
        memo: MemoMode,
    ) -> Self {
        let mut diagnostics = Vec::new();
        let mut params = HashMap::new();
        let mut takes_event = HashSet::new();
        for function in spliced_functions(ir) {
            let Some(node) = functions.by_span.get(&function.span) else {
                diagnostics.push(Diagnostic::new(
                    DiagnosticCode::Invariant,
                    "machine IR function not found in the machine module",
                    function.span,
                ));
                continue;
            };
            if let Some(symbol) = params_object(node) {
                params.insert(symbol, Param::ParamsObject);
            }
            for (key, symbol) in destructured(node, scoping) {
                let param = Param::from_name(&key);
                if param == Param::Event {
                    takes_event.insert(function.span);
                }
                params.insert(symbol, param);
            }
        }
        for span in inline_guard_spans(ir) {
            match functions.by_span.get(&span) {
                Some(node) => {
                    if let Some(symbol) = params_object(node) {
                        params.insert(symbol, Param::ParamsObject);
                    }
                    for (key, symbol) in destructured(node, scoping) {
                        let param = Param::from_name(&key);
                        if param == Param::Event {
                            takes_event.insert(span);
                        }
                        params.insert(symbol, param);
                    }
                }
                None => diagnostics.push(Diagnostic::new(
                    DiagnosticCode::Invariant,
                    "inline guard is not a function in the machine module",
                    span,
                )),
            }
        }

        for (symbol, param) in rewrite::getter_aliases(program, scoping, &params) {
            params.insert(symbol, param);
        }

        let module_level = ir.props.as_ref().map(|props| props.function.span);
        let mut taken: HashSet<String> = scoping
            .symbol_ids()
            .filter(|symbol| !params.contains_key(symbol))
            .filter(|symbol| {
                let declared = scoping.symbol_span(*symbol);
                !module_level
                    .is_some_and(|outer| outer.start <= declared.start && declared.end <= outer.end)
            })
            .map(|symbol| scoping.symbol_name(symbol).to_string())
            .collect();
        taken.extend(
            scoping
                .root_unresolved_references()
                .keys()
                .map(ToString::to_string),
        );
        if let Some(connect) = &connect {
            let connect_scoping = connect.scoping;
            taken.extend(
                connect_scoping
                    .symbol_ids()
                    .filter(|symbol| !connect.plan.dropped.contains(symbol))
                    .map(|symbol| connect_scoping.symbol_name(symbol).to_string()),
            );
            taken.extend(
                connect_scoping
                    .root_unresolved_references()
                    .keys()
                    .map(ToString::to_string),
            );
        }
        taken.extend(RESERVED.iter().map(ToString::to_string));
        let mut names = Names::new(taken);
        let n = HookNames {
            hook: names.fresh(hook),
            react: ReactNames {
                use_callback: names.fresh("useCallback"),
                use_effect: names.fresh("useEffect"),
                use_layout_effect: names.fresh("useLayoutEffect"),
                use_memo: names.fresh("useMemo"),
                use_ref: names.fresh("useRef"),
                use_state: names.fresh("useState"),
                flush_sync: names.fresh("flushSync"),
                compact: names.fresh("compact"),
                is_equal: names.fresh("isEqual"),
                get_active_element: names.fresh("getActiveElement"),
                get_document: names.fresh("getDocument"),
                is_active_element: names.fresh("isActiveElement"),
            },
            user_props: names.fresh("userProps"),
            create_scope: names.fresh("createScope"),
            reconcile_effects: names.fresh("reconcileEffects"),
            machine_props: names.fresh("machineProps"),
            scope: names.fresh("scope"),
            scope_ref: names.fresh("scopeRef"),
            props: names.fresh("props"),
            props_ref: names.fresh("propsRef"),
            state: names.fresh("machineState"),
            set_state: names.fresh("setMachineState"),
            state_ref: names.fresh("machineStateRef"),
            state_initial: names.fresh("initialMachineState"),
            status_ref: names.fresh("statusRef"),
            hydrated_ref: names.fresh("hydratedStateRef"),
            event_ref: names.fresh("eventRef"),
            previous_event_ref: names.fresh("previousEventRef"),
            refs: names.fresh("refs"),
            ref_helpers: RefHelpers {
                get: names.fresh("getRef"),
                set: names.fresh("setRef"),
            },
            replaces: names.fresh("replaces"),
            transition: names.fresh("transition"),
            transition_ref: names.fresh("transitionRef"),
            send: names.fresh("send"),
            exit_state: names.fresh("exitState"),
            enter_state: names.fresh("enterState"),
            effects_ref: names.fresh("effectsRef"),
            effects_snapshot: names.fresh("effects"),
            start_effect: names.fresh("startEffect"),
            start_watch_effect: names.fresh("startWatchEffect"),
            stop_effects: names.fresh("stopEffects"),
            start_state_effects: names.fresh("startStateEffects"),
            tracked_ref: names.fresh("trackedRef"),
            start_machine: names.fresh("startMachine"),
            mark_tracked: names.fresh("markTracked"),
            reconcile_machine: names.fresh("reconcileMachineEffects"),
            track_effects: ir
                .watch
                .iter()
                .flat_map(|watch| watch.tracks.iter())
                .map(|_| names.fresh("trackEffect"))
                .collect(),
            event: names.fresh("event"),
            previous: names.fresh("previous"),
            initial: names.fresh("initial"),
            key: names.fresh("key"),
            value: names.fresh("value"),
            next: names.fresh("next"),
            values: names.fresh("values"),
            tag: names.fresh("tag"),
            token: names.fresh("token"),
            normalize: names.fresh("normalize"),
            set_context: names.fresh("setContextKey"),
            service: names.fresh("machineService"),
            service_base: names.fresh("machineServiceBase"),
        };

        let bindables: Vec<(String, BindableLocal)> = ir
            .context
            .iter()
            .flat_map(|context| context.bindables.iter())
            .map(|bindable| {
                let base = pascal(&bindable.key);
                (
                    bindable.key.clone(),
                    BindableLocal {
                        names: BindableNames {
                            value: names.fresh(&format!("context{base}")),
                            reference: names.fresh(&format!("context{base}Ref")),
                            setter: names.fresh(&format!("setContext{base}")),
                            hash: names.fresh(&format!("context{base}Hash")),
                            initial: names.fresh(&format!("context{base}Initial")),
                        },
                        state: names.fresh(&format!("context{base}State")),
                        set_state: names.fresh(&format!("setContext{base}State")),
                        prop: names.fresh(&format!("context{base}Prop")),
                    },
                )
            })
            .collect();

        let mut functions_by_name = HashMap::new();
        for guard in &ir.implementations.guards {
            functions_by_name.insert(
                format!("guard:{}", guard.name),
                names.fresh(&format!("{}Guard", guard.name)),
            );
        }
        for action in &ir.implementations.actions {
            functions_by_name.insert(format!("action:{}", action.name), names.fresh(&action.name));
        }
        for effect in &ir.implementations.effects {
            functions_by_name.insert(
                format!("effect:{}", effect.name),
                names.fresh(&format!("{}Effect", effect.name)),
            );
        }
        let inline_guards = inline_guard_spans(ir)
            .into_iter()
            .map(|span| (span, names.fresh("inlineGuard")))
            .collect();
        let computed = ir
            .computed
            .iter()
            .map(|computed| {
                (
                    computed.name.clone(),
                    ComputedName {
                        name: names.fresh(&format!("computed{}", pascal(&computed.name))),
                        render: names.fresh(&format!(
                            "render{}",
                            pascal(&format!("computed{}", pascal(&computed.name)))
                        )),
                        takes_event: takes_event.contains(&computed.function.span),
                    },
                )
            })
            .collect::<HashMap<_, _>>();

        let tags: HashMap<String, Vec<String>> = ir
            .tags()
            .into_iter()
            .map(|tag| {
                (
                    tag.to_string(),
                    ir.leaves_with_tag(tag)
                        .into_iter()
                        .map(ToString::to_string)
                        .collect(),
                )
            })
            .collect();
        let targets = Targets {
            props: n.props.clone(),
            props_ref: n.props_ref.clone(),
            bindables: bindables
                .iter()
                .map(|(key, local)| (key.clone(), local.names.clone()))
                .collect(),
            refs: n.refs.clone(),
            ref_helpers: (memo == MemoMode::Compiler).then(|| n.ref_helpers.clone()),
            state: n.state.clone(),
            state_ref: n.state_ref.clone(),
            states: ir
                .states
                .iter()
                .map(|state| {
                    (
                        state.name.clone(),
                        ir.matching_leaves(&state.name)
                            .into_iter()
                            .map(ToString::to_string)
                            .collect(),
                    )
                })
                .collect(),
            tags,
            send: n.send.clone(),
            scope: n.scope.clone(),
            scope_ref: n.scope_ref.clone(),
            event_ref: n.event_ref.clone(),
            previous_event_ref: n.previous_event_ref.clone(),
            flush_sync: n.react.flush_sync.clone(),
            normalize: n.normalize.clone(),
            computed: computed.clone(),
            set_context: n.set_context.clone(),
            actions: ir
                .implementations
                .actions
                .iter()
                .map(|action| {
                    let local = &functions_by_name[&format!("action:{}", action.name)];
                    let argument = if takes_event.contains(&action.function.span) {
                        format!("{}.current", n.event_ref)
                    } else {
                        String::new()
                    };
                    (action.name.clone(), format!("{local}({argument})"))
                })
                .collect(),
            service: n.service.clone(),
        };
        let rewrite = |phase| {
            let mut rewriter = Rewriter::new(scoping, &params, &targets, phase);
            oxc_ast_visit::Visit::visit_program(&mut rewriter, program);
            rewriter.finish()
        };
        let render = rewrite(Phase::Render);
        let event = rewrite(Phase::Event);
        let connect_rewrite = match &connect {
            Some(connect) => {
                let mut rewriter = Rewriter::new(
                    connect.scoping,
                    &connect.plan.params,
                    &targets,
                    Phase::Render,
                );
                oxc_ast_visit::Visit::visit_program(&mut rewriter, connect.program);
                let mut rewrite = rewriter.finish();
                if connect.input.expose_service {
                    for span in &connect.plan.empty_returns {
                        diagnostics.push(Diagnostic::unsupported_construct(
                            "return without a value in a connect whose service escapes",
                            *span,
                        ));
                    }
                    for span in &connect.plan.returns {
                        rewrite.edits.push(rewrite::Edit {
                            span: Span::empty(span.start),
                            text: "[".to_string(),
                        });
                        rewrite.edits.push(rewrite::Edit {
                            span: Span::empty(span.end),
                            text: format!(", {}]", n.service),
                        });
                    }
                    rewrite
                        .edits
                        .sort_by_key(|edit| (edit.span.start, edit.span.end));
                }
                rewrite
            }
            None => Rewrite::default(),
        };

        Self {
            connect,
            connect_rewrite,
            source,
            program,
            scoping,
            functions,
            module_path,
            ir,
            n,
            bindables,
            functions_by_name,
            inline_guards,
            computed,
            takes_event,
            render,
            event,
            spliced: Vec::new(),
            diagnostics,
            needs_exit_state: false,
            needs_enter_state: false,
            needs_start_state_effects: false,
            memo,
        }
    }

    fn splice(&mut self, span: Span, phase: Phase) -> String {
        self.spliced.push(span);
        match phase {
            Phase::Render => self.render.apply(self.source, span),
            Phase::Event => self.event.apply(self.source, span),
        }
    }

    fn expression(&mut self, span: Span, phase: Phase) -> String {
        let text = self.splice(span, phase);
        match self.functions.by_span.get(&span) {
            Some(node) if node.method => format!("(function {text})"),
            _ => format!("({text})"),
        }
    }

    fn arrow(&mut self, function: &FunctionIr, phase: Phase) -> String {
        let body = self.splice(function.body, phase);
        let param = if self.takes_event.contains(&function.span) {
            "event"
        } else {
            ""
        };
        if function.concise {
            format!("({param}) => ({body})")
        } else {
            format!("({param}) => {body}")
        }
    }

    fn event_arg(&self, span: Span) -> String {
        if self.takes_event.contains(&span) {
            format!("{}.current", self.n.event_ref)
        } else {
            String::new()
        }
    }

    fn call_action(&mut self, name: &str) -> String {
        let Some(action) = self.ir.implementations.action(name) else {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!("action \"{name}\" without an implementation"),
                Span::default(),
            ));
            return String::new();
        };
        let local = &self.functions_by_name[&format!("action:{name}")];
        format!("{local}({});\n", self.event_arg(action.function.span))
    }

    fn actions(&mut self, actions: &ActionsIr) -> String {
        match actions {
            ActionsIr::List(names) => names.iter().map(|name| self.call_action(name)).collect(),
            ActionsIr::Choose(choose) => {
                let mut out = String::new();
                for (index, branch) in choose.branches.iter().enumerate() {
                    let body: String = branch
                        .actions
                        .iter()
                        .map(|name| self.call_action(name))
                        .collect();
                    let keyword = if index == 0 { "if" } else { "else if" };
                    match &branch.guard {
                        Some(guard) => {
                            let condition = self.guard(guard);
                            let _ = write!(out, "{keyword} ({condition}) {{\n{body}}}");
                        }
                        None if index == 0 => {
                            out.push_str(&body);
                            return out;
                        }
                        None => {
                            let _ = write!(out, " else {{\n{body}}}");
                            out.push('\n');
                            return out;
                        }
                    }
                    if index + 1 < choose.branches.len() {
                        out.push(' ');
                    }
                }
                out.push('\n');
                out
            }
        }
    }

    fn guard(&mut self, guard: &GuardIr) -> String {
        match guard {
            GuardIr::Named(name) => match self.ir.implementations.guard(name) {
                Some(implementation) => format!(
                    "{}({})",
                    self.functions_by_name[&format!("guard:{name}")],
                    self.event_arg(implementation.function.span)
                ),
                None => {
                    self.diagnostics.push(Diagnostic::unsupported_construct(
                        &format!("guard \"{name}\" without an implementation"),
                        Span::default(),
                    ));
                    "false".to_string()
                }
            },
            GuardIr::Inline(span) => {
                format!("{}({})", self.inline_guards[span], self.event_arg(*span))
            }
            GuardIr::And(guards) if guards.is_empty() => "true".to_string(),
            GuardIr::Or(guards) if guards.is_empty() => "false".to_string(),
            GuardIr::And(guards) => self.combine(guards, " && "),
            GuardIr::Or(guards) => self.combine(guards, " || "),
            GuardIr::Not(guard) => format!("!{}", self.guard(guard)),
        }
    }

    fn combine(&mut self, guards: &[GuardIr], operator: &str) -> String {
        let parts: Vec<String> = guards.iter().map(|guard| self.guard(guard)).collect();
        format!("({})", parts.join(operator))
    }

    fn state_actions(&mut self, state: &str, exit: bool) -> String {
        let Some(state) = self.ir.state(state) else {
            return String::new();
        };
        let actions = if exit { &state.exit } else { &state.entry };
        self.actions(actions)
    }

    fn dynamic_state_actions(&mut self, state: &str, exit: bool) -> String {
        let any = self.ir.states.iter().any(|candidate| {
            if exit {
                !candidate.exit.is_empty()
            } else {
                !candidate.entry.is_empty()
            }
        });
        if !any {
            return String::new();
        }
        if exit {
            self.needs_exit_state = true;
            format!("{}({state});\n", self.n.exit_state)
        } else {
            self.needs_enter_state = true;
            format!("{}({state});\n", self.n.enter_state)
        }
    }

    fn has_state_effects(&self) -> bool {
        self.ir.states.iter().any(|state| !state.effects.is_empty())
    }

    fn start_effects(&mut self, path: &str, names: &[String]) -> String {
        let mut out = String::new();
        for name in names {
            let Some(effect) = self.ir.implementations.effect(name) else {
                self.diagnostics.push(Diagnostic::unsupported_construct(
                    &format!("effect \"{name}\" without an implementation"),
                    Span::default(),
                ));
                continue;
            };
            let helper = match effect.cleanup {
                CleanupIr::WatchEffect(_) => &self.n.start_watch_effect,
                CleanupIr::None | CleanupIr::Returned => &self.n.start_effect,
            };
            let _ = writeln!(
                out,
                "{helper}({path}, {}({}));",
                self.functions_by_name[&format!("effect:{name}")],
                self.event_arg(effect.function.span)
            );
        }
        out
    }

    fn state_effects(&mut self, state: &str, start: bool) -> String {
        let Some(effects) = self.ir.state(state).map(|state| state.effects.clone()) else {
            return String::new();
        };
        if effects.is_empty() {
            String::new()
        } else if start {
            self.start_effects(&js_string(state), &effects)
        } else {
            format!("{}({});\n", self.n.stop_effects, js_string(state))
        }
    }

    fn dynamic_state_effects(&mut self, state: &str, start: bool) -> String {
        if !self.has_state_effects() {
            String::new()
        } else if start {
            self.needs_start_state_effects = true;
            format!("{}({state});\n", self.n.start_state_effects)
        } else {
            format!("{}({state});\n", self.n.stop_effects)
        }
    }

    fn chain_lifecycle(&mut self, from: &str, to: &str, reenter: bool) -> [String; 4] {
        let (exiting, entering) = self.ir.exit_enter(from, to, reenter);
        let exiting: Vec<String> = exiting.iter().map(|state| state.name.clone()).collect();
        let entering: Vec<String> = entering.iter().map(|state| state.name.clone()).collect();
        let stop = exiting
            .iter()
            .map(|state| self.state_effects(state, false))
            .collect();
        let exit = exiting
            .iter()
            .map(|state| self.state_actions(state, true))
            .collect();
        let start = entering
            .iter()
            .map(|state| self.state_effects(state, true))
            .collect();
        let entry = entering
            .iter()
            .map(|state| self.state_actions(state, false))
            .collect();
        [stop, exit, start, entry]
    }

    fn per_leaf(&mut self, transition: &TransitionIr) -> String {
        let leaves: Vec<String> = self.ir.leaves().map(|leaf| leaf.name.clone()).collect();
        let mut out = format!("switch ({}.current) {{\n", self.n.state_ref);
        for leaf in leaves {
            let body = self.transition_body(Some(&leaf), transition);
            let _ = writeln!(out, "case {}: {{\n{body}break;\n}}", js_string(&leaf));
        }
        out.push_str("}\n");
        out
    }

    fn transition_body(&mut self, from: Option<&str>, transition: &TransitionIr) -> String {
        if from.is_none()
            && (transition.target.is_some() || transition.reenter)
            && self.ir.has_compound_states()
        {
            return self.per_leaf(transition);
        }
        let actions = self.actions(&transition.actions);
        let n_state_ref = self.n.state_ref.clone();
        match (from, transition.target.as_deref()) {
            (Some(from), Some(target)) if target != from => {
                let [stop, exit, start, entry] = self.chain_lifecycle(from, target, false);
                format!(
                    "{}(() => {{\n{}({});\n{stop}{exit}{actions}{start}{entry}}});\n",
                    self.n.react.flush_sync,
                    self.n.set_state,
                    js_string(target)
                )
            }
            (Some(from), _) if transition.reenter => {
                let [stop, exit, start, entry] = self.chain_lifecycle(from, from, true);
                format!("{stop}{exit}{actions}{start}{entry}")
            }
            (Some(_), _) => actions,
            (None, Some(target)) => {
                let previous = self.n.previous.clone();
                let stop = self.dynamic_state_effects(&previous, false);
                let exit = self.dynamic_state_actions(&previous, true);
                let start = self.state_effects(target, true);
                let entry = self.state_actions(target, false);
                let mut out = format!(
                    "if ({n_state_ref}.current !== {target_literal}) {{\nconst {previous} = {n_state_ref}.current;\n{flush}(() => {{\n{set}({target_literal});\n{stop}{exit}{actions}{start}{entry}}});\n}}",
                    target_literal = js_string(target),
                    flush = self.n.react.flush_sync,
                    set = self.n.set_state,
                );
                if transition.reenter {
                    let stop = self.state_effects(target, false);
                    let exit = self.state_actions(target, true);
                    let _ = write!(out, " else {{\n{stop}{exit}{actions}{start}{entry}}}");
                } else {
                    let _ = write!(out, " else {{\n{actions}}}");
                }
                out.push('\n');
                out
            }
            (None, None) if transition.reenter => {
                let current = format!("{n_state_ref}.current");
                let stop = self.dynamic_state_effects(&current, false);
                let exit = self.dynamic_state_actions(&current, true);
                let start = self.dynamic_state_effects(&current, true);
                let entry = self.dynamic_state_actions(&current, false);
                format!("{stop}{exit}{actions}{start}{entry}")
            }
            (None, None) => actions,
        }
    }

    fn transitions(&mut self, from: Option<&str>, transitions: &[TransitionIr]) -> String {
        let mut out = String::new();
        for transition in transitions {
            let body = self.transition_body(from, transition);
            match &transition.guard {
                Some(guard) => {
                    let condition = self.guard(guard);
                    let _ = writeln!(out, "if ({condition}) {{\n{body}return;\n}}");
                }
                None => {
                    let _ = writeln!(out, "{body}return;");
                    return out;
                }
            }
        }
        out.push_str("return;\n");
        out
    }

    fn generate(&mut self) -> String {
        let ir = self.ir;
        let mut hook = String::new();
        let r = &self.n.react;
        let use_effect = r.use_effect.clone();
        let (use_callback, use_layout_effect, use_memo, use_ref, use_state, flush_sync, compact) = (
            r.use_callback.clone(),
            r.use_layout_effect.clone(),
            r.use_memo.clone(),
            r.use_ref.clone(),
            r.use_state.clone(),
            r.flush_sync.clone(),
            r.compact.clone(),
        );
        let n_scope = self.n.scope.clone();
        let n_props = self.n.props.clone();
        let n_props_ref = self.n.props_ref.clone();
        let n_user_props = self.n.user_props.clone();
        let n_event_ref = self.n.event_ref.clone();
        let n_state = self.n.state.clone();
        let n_state_ref = self.n.state_ref.clone();
        let n_status_ref = self.n.status_ref.clone();
        let n_refs = self.n.refs.clone();
        let n_value = self.n.value.clone();
        let n_next = self.n.next.clone();
        let n_key = self.n.key.clone();

        let scope_props = format!(
            "{{ id: {n_user_props}.id, ids: {n_user_props}.ids, getRootNode: {n_user_props}.getRootNode }}"
        );
        let create_scope = &self.n.create_scope;
        let _ = match self.memo {
            MemoMode::Manual => writeln!(
                hook,
                "const {n_scope} = {use_memo}(() => {create_scope}({scope_props}), [{n_user_props}.id, {n_user_props}.ids, {n_user_props}.getRootNode]);"
            ),
            MemoMode::Compiler => {
                writeln!(hook, "const {n_scope} = {create_scope}({scope_props});")
            }
        };
        let mut module_functions = String::new();
        match &ir.props {
            Some(props) => {
                let function = &props.function;
                let params_text = match self.functions.by_span.get(&function.span) {
                    Some(node) => self.source
                        [node.params.span.start as usize..node.params.span.end as usize]
                        .to_string(),
                    None => "()".to_string(),
                };
                let params_text = if params_text.starts_with('(') {
                    params_text
                } else {
                    format!("({params_text})")
                };
                let body = self.splice(function.body, Phase::Render);
                let body = if function.concise {
                    format!("{{ return ({body}); }}")
                } else {
                    body
                };
                let _ = writeln!(
                    module_functions,
                    "function {}{params_text} {body}",
                    self.n.machine_props
                );
                let _ = writeln!(
                    hook,
                    "const {n_props} = {}({{ props: {compact}({n_user_props}), scope: {n_scope} }});",
                    self.n.machine_props
                );
            }
            None => {
                let _ = writeln!(hook, "const {n_props} = {n_user_props};");
            }
        }
        let _ = writeln!(hook, "const {n_props_ref} = {use_ref}({n_props});");
        let n_scope_ref = self.n.scope_ref.clone();
        let _ = writeln!(hook, "const {n_scope_ref} = {use_ref}({n_scope});");

        let bindables: Vec<_> = ir
            .context
            .iter()
            .flat_map(|context| context.bindables.iter())
            .collect();
        let mut setters = String::new();
        let mut sync_refs = String::new();
        let mut machine_names: Vec<String> = Vec::new();
        let mut render_locals = vec![n_scope.clone(), n_props.clone(), n_user_props.clone()];
        if let Some(context) = &ir.context {
            for statement in &context.prelude {
                let text = self.splice(*statement, Phase::Render);
                let _ = writeln!(hook, "{text}");
            }
            render_locals.extend(self.prelude_locals(&context.function, &context.prelude));
        }
        for bindable in &bindables {
            let local = &self
                .bindables
                .iter()
                .find(|(key, _)| *key == bindable.key)
                .map(|(_, local)| BindableLocal {
                    names: local.names.clone(),
                    state: local.state.clone(),
                    set_state: local.set_state.clone(),
                    prop: local.prop.clone(),
                })
                .expect("bindable names allocated");
            let default = bindable.default_value.map(|span| {
                let value = self.expression(span, Phase::Render);
                if bindable.prelude.is_empty() {
                    return value;
                }
                let statements: Vec<String> = bindable
                    .prelude
                    .iter()
                    .map(|statement| self.splice(*statement, Phase::Render))
                    .collect();
                format!(
                    "(() => {{\n{}\nreturn {value};\n}})()",
                    statements.join("\n")
                )
            });
            match bindable.value {
                Some(value) => {
                    let value_text = self.expression(value, Phase::Render);
                    let initial = match &default {
                        Some(default) => format!("{} ?? {default}", local.prop),
                        None => local.prop.clone(),
                    };
                    let _ = writeln!(hook, "const {} = {value_text};", local.prop);
                    let initial = self.initial_state(&mut hook, &bindable.key, local, initial);
                    let _ = writeln!(
                        hook,
                        "const [{}, {}] = {use_state}({initial});",
                        local.state, local.set_state
                    );
                    let _ = writeln!(
                        hook,
                        "const {} = {} !== undefined ? {} : {};",
                        local.names.value, local.prop, local.prop, local.state
                    );
                }
                None => {
                    let initial = default.unwrap_or_else(|| "undefined".to_string());
                    let initial = self.initial_state(&mut hook, &bindable.key, local, initial);
                    let _ = writeln!(
                        hook,
                        "const [{}, {}] = {use_state}({initial});",
                        local.names.value, local.set_state
                    );
                }
            }
            let _ = writeln!(
                hook,
                "const {} = {use_ref}({});",
                local.names.reference, local.names.value
            );
            let _ = writeln!(
                sync_refs,
                "{}.current = {};",
                local.names.reference, local.names.value
            );

            let mut body = format!(
                "const {n_value} = typeof {n_next} === \"function\" ? {n_next}({}.current) : {n_next};\n",
                local.names.reference
            );
            let set_state = format!("{}({n_value});\n", local.set_state);
            match bindable.value {
                Some(value) => {
                    let controlled = self.expression(value, Phase::Event);
                    let _ = write!(body, "if ({controlled} === undefined) {set_state}");
                }
                None => body.push_str(&set_state),
            }
            if let Some(on_change) = bindable.on_change {
                let on_change = self.expression(on_change, Phase::Event);
                let equal = match bindable.is_equal {
                    Some(is_equal) => {
                        let is_equal = self.expression(is_equal, Phase::Event);
                        format!("{is_equal}({n_value}, {}.current)", local.names.reference)
                    }
                    None => format!("Object.is({n_value}, {}.current)", local.names.reference),
                };
                let _ = writeln!(
                    body,
                    "if (!{equal}) {on_change}({n_value}, {}.current);",
                    local.names.reference
                );
            }
            let body = if bindable.sync {
                format!("{flush_sync}(() => {{\n{body}}});\n")
            } else {
                body
            };
            let _ = writeln!(
                setters,
                "const {} = ({n_next}) => {{\n{body}}};",
                local.names.setter
            );
            machine_names.push(local.names.setter.clone());
            render_locals.extend([
                local.names.value.clone(),
                local.prop.clone(),
                local.state.clone(),
            ]);
        }

        let static_initial = match &ir.initial_state {
            InitialState::Static { state, .. } => {
                let literal = js_string(state);
                let _ = writeln!(
                    hook,
                    "const [{n_state}, {}] = {use_state}({literal});",
                    self.n.set_state
                );
                literal
            }
            InitialState::Dynamic { function } => {
                let arrow = self.arrow(function, Phase::Render);
                let compound: Vec<(String, String)> = ir
                    .states
                    .iter()
                    .filter(|state| state.initial.is_some())
                    .filter_map(|state| {
                        ir.resolve_initial(&state.name)
                            .map(|leaf| (state.name.clone(), leaf))
                    })
                    .collect();
                let arrow = if compound.is_empty() {
                    arrow
                } else {
                    let value = &self.n.value;
                    let resolved =
                        compound
                            .iter()
                            .rev()
                            .fold(value.clone(), |rest, (state, leaf)| {
                                format!(
                                    "{value} === {} ? {} : {rest}",
                                    js_string(state),
                                    js_string(leaf)
                                )
                            });
                    format!("() => {{\nconst {value} = ({arrow})();\nreturn {resolved};\n}}")
                };
                let _ = writeln!(
                    hook,
                    "const [{}] = {use_state}({arrow});",
                    self.n.state_initial
                );
                let _ = writeln!(
                    hook,
                    "const [{n_state}, {}] = {use_state}({});",
                    self.n.set_state, self.n.state_initial
                );
                self.n.state_initial.clone()
            }
        };
        render_locals.push(n_state.clone());
        let _ = writeln!(hook, "const {n_state_ref} = {use_ref}({n_state});");
        let _ = writeln!(sync_refs, "{n_state_ref}.current = {n_state};");
        let _ = writeln!(hook, "const {n_status_ref} = {use_ref}({NOT_STARTED});");
        let _ = writeln!(
            hook,
            "const {} = {use_ref}(undefined);",
            self.n.hydrated_ref
        );
        let _ = writeln!(hook, "const {n_event_ref} = {use_ref}({{ type: \"\" }});");
        let _ = writeln!(
            hook,
            "const {} = {use_ref}(null);",
            self.n.previous_event_ref
        );
        let refs_object = match &ir.refs {
            Some(refs) => {
                let entries: Vec<String> = refs
                    .entries
                    .iter()
                    .map(|entry| {
                        let value = self.splice(entry.value, Phase::Render);
                        format!("{}: {value}", js_string(&entry.key))
                    })
                    .collect();
                format!("{{ {} }}", entries.join(", "))
            }
            None => "{}".to_string(),
        };
        let _ = match self.memo {
            MemoMode::Manual => writeln!(hook, "const {n_refs} = {use_ref}({refs_object});"),
            MemoMode::Compiler => writeln!(
                hook,
                "const [{n_refs}] = {use_state}(() => ({{ current: {refs_object} }}));"
            ),
        };
        let transition_ref_declaration =
            format!("const {} = {use_ref}(null);\n", self.n.transition_ref);
        hook.push_str(&transition_ref_declaration);
        let uses_effects = !ir.effects.is_empty() || self.has_state_effects();
        let uses_watch_effects = ir
            .implementations
            .effects
            .iter()
            .any(|effect| matches!(effect.cleanup, CleanupIr::WatchEffect(_)));
        let n_effects_ref = self.n.effects_ref.clone();
        if uses_effects {
            let _ = writeln!(hook, "const {n_effects_ref} = {use_ref}(new Set());");
        }
        let (n_event, n_token, n_replaces, n_transition_ref) = (
            self.n.event.clone(),
            self.n.token.clone(),
            self.n.replaces.clone(),
            self.n.transition_ref.clone(),
        );
        let send = self.n.send.clone();
        let send_body = |transition: &str| {
            format!(
                "({n_event}) => {{\nconst {n_key} = {n_event}.replaces;\nconst {n_token} = {n_key} ? Symbol({n_key}) : undefined;\nif ({n_key}) {n_replaces}.set({n_key}, {n_token});\nqueueMicrotask(() => {{\nif ({n_key} && {n_token} && {n_replaces}.get({n_key}) !== {n_token}) return;\n{transition}({n_event});\n}});\n}}"
            )
        };
        let send_preludes = SendPreludes {
            memo: self.memo,
            memoized: format!(
                "const {n_replaces} = new Map();\nconst {send} = {};\n",
                send_body(&self.n.transition)
            ),
            per_render: match self.memo {
                MemoMode::Manual => format!(
                    "const [{n_replaces}] = {use_state}(() => new Map());\nconst {send} = {use_callback}({}, [{n_replaces}]);\n",
                    send_body(&format!("{n_transition_ref}.current?."))
                ),
                MemoMode::Compiler => format!(
                    "const [{n_replaces}] = {use_state}(() => new Map());\nconst {send} = {};\n",
                    send_body(&format!("{n_transition_ref}.current?."))
                ),
            },
            inline: format!(
                "const [{n_replaces}] = {use_state}(() => new Map());\nconst {send} = {};\n",
                send_body(&self.n.transition)
            ),
            transition_ref_declaration,
            transition_ref_sync: format!("{n_transition_ref}.current = {};\n", self.n.transition),
        };
        machine_names.push(send.clone());
        let has_tracks = ir
            .watch
            .as_ref()
            .is_some_and(|watch| !watch.tracks.is_empty());
        if has_tracks {
            let _ = writeln!(hook, "const {} = {use_ref}(false);", self.n.tracked_ref);
        }
        let machine_start = hook.len();
        hook.push_str(&setters);
        if self.uses_dynamic_set() {
            let cases: String = bindables
                .iter()
                .filter_map(|bindable| {
                    self.bindables
                        .iter()
                        .find(|(key, _)| *key == bindable.key)
                        .map(|(key, local)| {
                            format!(
                                "case {}: {}({n_value}); break;\n",
                                js_string(key),
                                local.names.setter
                            )
                        })
                })
                .collect();
            let _ = writeln!(
                hook,
                "const {} = ({n_key}, {n_value}) => {{\nswitch ({n_key}) {{\n{cases}}}\n}};",
                self.n.set_context
            );
            machine_names.push(self.n.set_context.clone());
        }
        let mut hashed: Vec<String> = self
            .render
            .hashes
            .iter()
            .chain(self.event.hashes.iter())
            .chain(self.connect_rewrite.hashes.iter())
            .map(|(_, key)| key.clone())
            .collect();
        hashed.sort();
        hashed.dedup();
        for bindable in &bindables {
            if !hashed.contains(&bindable.key) {
                continue;
            }
            let hash_name = self
                .bindables
                .iter()
                .find(|(key, _)| *key == bindable.key)
                .map(|(_, local)| local.names.hash.clone())
                .unwrap_or_default();
            let body = match bindable.hash {
                Some(hash) => {
                    let hash = self.expression(hash, Phase::Event);
                    format!("{hash}({n_value}) ?? String({n_value})")
                }
                None => format!("String({n_value})"),
            };
            let _ = writeln!(hook, "const {hash_name} = ({n_value}) => {body};");
            machine_names.push(hash_name);
        }
        if uses_effects {
            let _ = writeln!(
                hook,
                "const {} = (path, cleanup) => {{\n{n_effects_ref}.current.add({{ path, cleanup: typeof cleanup === \"function\" ? cleanup : undefined }});\n}};",
                self.n.start_effect
            );
            machine_names.push(self.n.start_effect.clone());
            if uses_watch_effects {
                let _ = writeln!(
                    hook,
                    "const {} = (path, effect) => {{\nconst cleanup = effect.setup();\n{n_effects_ref}.current.add({{ path, cleanup: typeof cleanup === \"function\" ? cleanup : undefined, deps: effect.deps, setup: effect.setup, values: effect.deps.map((dep) => dep()), pending: false }});\n}};",
                    self.n.start_watch_effect
                );
                machine_names.push(self.n.start_watch_effect.clone());
            }
            let _ = writeln!(
                hook,
                "const {} = (path) => {{\nfor (const record of {n_effects_ref}.current) {{\nif (record.path !== path) continue;\nrecord.cleanup?.(\"exit\");\n{n_effects_ref}.current.delete(record);\n}}\n}};",
                self.n.stop_effects
            );
            machine_names.push(self.n.stop_effects.clone());
        }

        let mut implementations = String::new();
        for computed in &ir.computed {
            let arrow = self.arrow(&computed.function, Phase::Event);
            let name = self.computed[&computed.name].name.clone();
            let _ = writeln!(implementations, "const {name} = {arrow};");
            machine_names.push(name);
        }
        for guard in &ir.implementations.guards {
            let arrow = self.arrow(&guard.function, Phase::Event);
            let name = self.functions_by_name[&format!("guard:{}", guard.name)].clone();
            let _ = writeln!(implementations, "const {name} = {arrow};");
            machine_names.push(name);
        }
        for span in inline_guard_spans(ir) {
            let function = self.inline_function(span);
            let arrow = self.arrow(&function, Phase::Event);
            let name = self.inline_guards[&span].clone();
            let _ = writeln!(implementations, "const {name} = {arrow};");
            machine_names.push(name);
        }
        for action in &ir.implementations.actions {
            let arrow = self.arrow(&action.function, Phase::Event);
            let name = self.functions_by_name[&format!("action:{}", action.name)].clone();
            let _ = writeln!(implementations, "const {name} = {arrow};");
            machine_names.push(name);
        }
        let effects: Vec<EffectIr> = ir.implementations.effects.clone();
        for effect in &effects {
            let local = self.functions_by_name[&format!("effect:{}", effect.name)].clone();
            let arrow = self.effect_function(effect);
            let _ = writeln!(implementations, "const {local} = {arrow};");
            machine_names.push(local);
        }
        hook.push_str(&implementations);

        let mut transition = String::new();
        let _ = writeln!(
            transition,
            "const {} = ({n_event}) => {{\nif ({n_status_ref}.current !== {STARTED}) return;\n{}.current = {n_event_ref}.current;\n{n_event_ref}.current = {n_event};",
            self.n.transition, self.n.previous_event_ref
        );
        let leaf_events: Vec<(&str, Vec<&EventIr>)> = ir
            .leaves()
            .map(|leaf| {
                let mut events: Vec<&EventIr> = Vec::new();
                for state in ir.chain(&leaf.name).into_iter().rev() {
                    for event in &state.on {
                        if !events.iter().any(|seen| seen.event == event.event) {
                            events.push(event);
                        }
                    }
                }
                (leaf.name.as_str(), events)
            })
            .filter(|(_, events)| !events.is_empty())
            .collect();
        if !leaf_events.is_empty() {
            let _ = writeln!(transition, "switch ({n_state_ref}.current) {{");
            for (leaf, events) in leaf_events {
                let _ = writeln!(
                    transition,
                    "case {}: {{\nswitch ({n_event}.type) {{",
                    js_string(leaf)
                );
                for event in events {
                    let body = self.transitions(Some(leaf), &event.transitions);
                    let _ = writeln!(transition, "case {}: {{\n{body}}}", js_string(&event.event));
                }
                transition.push_str("}\nbreak;\n}\n");
            }
            transition.push_str("}\n");
        }
        if !ir.on.is_empty() {
            let _ = writeln!(transition, "switch ({n_event}.type) {{");
            for event in &ir.on {
                let body = self.transitions(None, &event.transitions);
                let _ = writeln!(transition, "case {}: {{\n{body}}}", js_string(&event.event));
            }
            transition.push_str("}\n");
        }
        transition.push_str("};\n");

        let machine_entry = self.actions(&ir.entry);
        let machine_effects = self.start_effects(&js_string(INIT_STATE), &ir.effects);
        let machine_exit = self.actions(&ir.exit);
        let n_initial = self.n.initial.clone();
        let start_initial = self.dynamic_state_effects(&n_initial, true);
        let enter_initial = self.dynamic_state_actions(&n_initial, false);

        let mut helpers = String::new();
        if self.needs_exit_state || self.needs_enter_state || self.needs_start_state_effects {
            let state_param = self.n.state.clone() + "Name";
            for (kind, needed, name) in [
                (0, self.needs_exit_state, self.n.exit_state.clone()),
                (1, self.needs_enter_state, self.n.enter_state.clone()),
                (
                    2,
                    self.needs_start_state_effects,
                    self.n.start_state_effects.clone(),
                ),
            ] {
                if !needed {
                    continue;
                }
                let mut cases = String::new();
                let leaves: Vec<String> = ir.leaves().map(|leaf| leaf.name.clone()).collect();
                for leaf in leaves {
                    let mut chain: Vec<String> = ir
                        .chain(&leaf)
                        .iter()
                        .map(|state| state.name.clone())
                        .collect();
                    if kind == 0 {
                        chain.reverse();
                    }
                    let body: String = chain
                        .iter()
                        .map(|state| match kind {
                            0 => self.state_actions(state, true),
                            1 => self.state_actions(state, false),
                            _ => self.state_effects(state, true),
                        })
                        .collect();
                    let state = leaf;
                    if !body.is_empty() {
                        let _ = writeln!(cases, "case {}: {{\n{body}break;\n}}", js_string(&state));
                    }
                }
                let _ = writeln!(
                    helpers,
                    "const {name} = ({state_param}) => {{\nswitch ({state_param}) {{\n{cases}}}\n}};"
                );
                machine_names.push(name);
            }
        }
        hook.push_str(&helpers);
        hook.push_str(&transition);
        machine_names.push(self.n.transition.clone());

        let hydrated = self.n.hydrated_ref.clone();
        let initial_line = if enter_initial.is_empty() && start_initial.is_empty() {
            String::new()
        } else {
            format!("const {n_initial} = {hydrated}.current ?? {static_initial};\n")
        };
        let (snapshot, stop_all) = if uses_effects {
            let effects = &self.n.effects_snapshot;
            (
                format!("const {effects} = {n_effects_ref}.current;\n"),
                format!(
                    "{effects}.forEach((record) => record.cleanup?.(\"exit\"));\n{n_effects_ref}.current = new Set();\n"
                ),
            )
        } else {
            (String::new(), String::new())
        };
        let start_machine = self.n.start_machine.clone();
        let _ = writeln!(
            hook,
            "const {start_machine} = () => {{\nqueueMicrotask(() => {{\n{n_status_ref}.current = {STARTED};\n{initial_line}{start_initial}{machine_entry}{machine_effects}{enter_initial}}});\n{snapshot}return () => {{\n{hydrated}.current = {n_state_ref}.current;\n{n_status_ref}.current = {STOPPED};\n{stop_all}queueMicrotask(() => {{\n{machine_exit}{n_status_ref}.current = {STOPPED};\n}});\n}};\n}};"
        );
        machine_names.push(start_machine.clone());
        let tracks = self.tracks();
        for (name, (body, _)) in self.n.track_effects.clone().into_iter().zip(&tracks) {
            let _ = writeln!(hook, "const {name} = () => {{\n{body}}};");
            machine_names.push(name);
        }
        let tracked = self.n.tracked_ref.clone();
        let mark_tracked = self.n.mark_tracked.clone();
        if has_tracks {
            let _ = writeln!(
                hook,
                "const {mark_tracked} = () => {{\n{tracked}.current = true;\nreturn () => {{\n{tracked}.current = false;\n}};\n}};"
            );
            machine_names.push(mark_tracked.clone());
        }
        let reconcile_machine = self.n.reconcile_machine.clone();
        if uses_effects && uses_watch_effects {
            let _ = writeln!(
                hook,
                "const {reconcile_machine} = () => {{\nif ({n_status_ref}.current !== {STARTED}) return;\n{reconcile_effects}(() => {n_effects_ref}.current);\n}};",
                reconcile_effects = self.n.reconcile_effects
            );
            machine_names.push(reconcile_machine.clone());
        }
        if self.uses_service_facade() {
            let _ = writeln!(
                hook,
                "const {} = {};",
                self.n.service_base,
                self.service_facade()
            );
            machine_names.push(self.n.service_base.clone());
        }
        let machine_end = hook.len();
        if self.uses_service_facade() {
            let _ = writeln!(
                hook,
                "const {} = {{ ...{}, scope: {} }};",
                self.n.service, self.n.service_base, self.n.scope
            );
        }

        let _ = writeln!(
            hook,
            "{use_layout_effect}(() => {{\n{n_props_ref}.current = {n_props};\n{n_scope_ref}.current = {n_scope};\n{sync_refs}{}}});",
            send_preludes.transition_ref_sync
        );
        let _ = writeln!(hook, "{use_layout_effect}({start_machine}, []);");
        hook.push_str(&self.render_computed());
        for (name, (_, deps)) in self.n.track_effects.clone().into_iter().zip(&tracks) {
            let _ = writeln!(hook, "{use_effect}({name}, [{deps}]);");
        }
        if has_tracks {
            let _ = writeln!(hook, "{use_effect}({mark_tracked}, []);");
        }
        if uses_effects && uses_watch_effects {
            let _ = writeln!(hook, "{use_effect}({reconcile_machine});");
        }

        let connect_parts = match self.connect {
            Some(connect) => self.connect_body(connect, &mut hook),
            None => {
                let service = self.service();
                let _ = writeln!(hook, "return {service};");
                ModuleParts::default()
            }
        };

        let module_refs: Vec<(Span, SymbolId)> = self
            .render
            .module_refs
            .iter()
            .chain(self.event.module_refs.iter())
            .filter(|(span, _)| self.in_spliced(*span))
            .copied()
            .collect();
        let props_span = ir.props.as_ref().map(|props| props.function.span);
        let hook_module_names: HashSet<String> = module_refs
            .iter()
            .filter(|(span, _)| {
                !props_span.is_some_and(|outer| outer.start <= span.start && span.end <= outer.end)
            })
            .map(|(_, symbol)| self.scoping.symbol_name(*symbol).to_string())
            .collect();
        let rewrite_diagnostics: Vec<Diagnostic> = self
            .render
            .diagnostics
            .iter()
            .chain(self.event.diagnostics.iter())
            .filter(|diagnostic| self.in_spliced(diagnostic.span))
            .cloned()
            .collect();
        let mut seen = HashSet::new();
        for diagnostic in rewrite_diagnostics {
            if seen.insert((diagnostic.span, diagnostic.message.clone())) {
                self.diagnostics.push(diagnostic);
            }
        }
        let parts = module::module_parts(
            self.program,
            self.scoping,
            self.source,
            self.module_path,
            (ir.config, "the machine config"),
            module_refs,
            &mut self.diagnostics,
        );
        let parts = match self.connect {
            Some(connect) => self.merge_parts(connect, parts, connect_parts, &hook_module_names),
            None => parts,
        };

        let hook = memoize_machine(
            &hook,
            machine_start..machine_end,
            &send_preludes,
            &machine_names,
            &render_locals,
            (&self.n.react.use_ref, &self.n.react.use_state),
            &self.n.refs,
        );
        let r = &self.n.react;
        let mut out = String::new();
        let mut react = Vec::new();
        if hook.contains(&format!("{}(", r.use_callback)) {
            react.push(alias("useCallback", &r.use_callback));
        }
        if hook.contains(&format!("{}(", r.use_effect)) {
            react.push(alias("useEffect", &r.use_effect));
        }
        react.push(alias("useLayoutEffect", &r.use_layout_effect));
        if hook.contains(&format!("{}(", r.use_memo)) {
            react.push(alias("useMemo", &r.use_memo));
        }
        react.extend([alias("useRef", &r.use_ref), alias("useState", &r.use_state)]);
        let _ = writeln!(out, "import {{ {} }} from \"react\";", react.join(", "));
        let _ = writeln!(
            out,
            "import {{ {} }} from \"react-dom\";",
            alias("flushSync", &r.flush_sync)
        );
        let _ = writeln!(
            out,
            "import {{ {}, {}, {} }} from \"@zag-js/dom-query\";",
            alias("getActiveElement", &r.get_active_element),
            alias("getDocument", &r.get_document),
            alias("isActiveElement", &r.is_active_element)
        );
        let mut utils = Vec::new();
        if ir.props.is_some() {
            utils.push(alias("compact", &r.compact));
        }
        if uses_effects && uses_watch_effects {
            utils.push(alias("isEqual", &r.is_equal));
        }
        if !utils.is_empty() {
            let _ = writeln!(
                out,
                "import {{ {} }} from \"@zag-js/utils\";",
                utils.join(", ")
            );
        }
        for import in render_imports(&parts.imports) {
            let _ = writeln!(out, "{import}");
        }
        for statement in &parts.statements {
            let _ = writeln!(out, "{}", statement.text);
        }
        let _ = writeln!(out, "{}", self.create_scope());
        if uses_effects && uses_watch_effects {
            let _ = writeln!(out, "{}", self.reconcile_effects());
        }
        if self.memo == MemoMode::Compiler {
            let RefHelpers { get, set } = &self.n.ref_helpers;
            if references(&hook, get) {
                let _ = writeln!(
                    out,
                    "function {get}(refs, key) {{\nreturn refs.current[key];\n}}"
                );
            }
            if references(&hook, set) {
                let _ = writeln!(
                    out,
                    "function {set}(refs, key, value) {{\nrefs.current[key] = value;\n}}"
                );
            }
        }
        out.push_str(&module_functions);
        let normalize_param = match self.connect {
            Some(_) => format!(", {}", self.n.normalize),
            None => String::new(),
        };
        let _ = writeln!(
            out,
            "export function {}({n_user_props} = {{}}{normalize_param}) {{\n{hook}}}",
            self.n.hook
        );
        out
    }

    fn effect_function(&mut self, effect: &EffectIr) -> String {
        let CleanupIr::WatchEffect(watch) = &effect.cleanup else {
            return self.arrow(&effect.function, Phase::Event);
        };
        let deps: Vec<String> = watch
            .deps
            .iter()
            .map(|dep| format!("() => ({})", self.splice(*dep, Phase::Event)))
            .collect();
        let setup = self.arrow(&watch.setup, Phase::Event);
        let param = if self.takes_event.contains(&effect.function.span) {
            "event"
        } else {
            ""
        };
        format!(
            "({param}) => ({{ deps: [{}], setup: {setup} }})",
            deps.join(", ")
        )
    }

    fn render_computed(&mut self) -> String {
        let within = |outer: &Span, span: Span| outer.start <= span.start && span.end <= outer.end;
        let deps: Vec<Span> = self
            .ir
            .watch
            .iter()
            .flat_map(|watch| watch.tracks.iter())
            .flat_map(|track| track.deps.iter().copied())
            .collect();
        let statements: Vec<Span> = self
            .connect
            .as_ref()
            .map(|connect| connect.plan.statements.clone())
            .unwrap_or_default();
        let mut needed: Vec<(String, Span)> = Vec::new();
        let used = self
            .connect_rewrite
            .computed
            .iter()
            .filter(|(span, _)| statements.iter().any(|outer| within(outer, *span)))
            .chain(
                self.render
                    .computed
                    .iter()
                    .filter(|(span, _)| deps.iter().any(|dep| within(dep, *span))),
            );
        for (span, key) in used {
            if !needed.iter().any(|(name, _)| name == key) {
                needed.push((key.clone(), *span));
            }
        }
        let mut index = 0;
        while index < needed.len() {
            if let Some(computed) = self.ir.computed.iter().find(|c| c.name == needed[index].0) {
                let span = computed.function.span;
                for (call, key) in &self.render.computed {
                    if within(&span, *call) && !needed.iter().any(|(name, _)| name == key) {
                        needed.push((key.clone(), needed[index].1));
                    }
                }
            }
            index += 1;
        }
        let mut out = String::new();
        for computed in &self.ir.computed {
            let Some((_, span)) = needed.iter().find(|(name, _)| *name == computed.name) else {
                continue;
            };
            if self.computed[&computed.name].takes_event {
                self.diagnostics.push(Diagnostic::unsupported_construct(
                    &format!(
                        "computed(\"{}\") that reads the event during render",
                        computed.name
                    ),
                    *span,
                ));
                continue;
            }
            let arrow = self.arrow(&computed.function, Phase::Render);
            let _ = writeln!(
                out,
                "const {} = {arrow};",
                self.computed[&computed.name].render
            );
        }
        out
    }

    fn tracks(&mut self) -> Vec<(String, String)> {
        let Some(watch) = self.ir.watch.as_ref() else {
            return Vec::new();
        };
        let mut out = Vec::new();
        for track in &watch.tracks {
            let deps: Vec<String> = track
                .deps
                .iter()
                .map(|dep| self.splice(*dep, Phase::Render))
                .collect();
            let body: String = match &track.actions {
                Some(actions) => actions.iter().map(|name| self.call_action(name)).collect(),
                None => {
                    let callback = self.splice(track.callback.body, Phase::Event);
                    if track.callback.concise {
                        format!("return ({callback});\n")
                    } else {
                        format!("{callback}\n")
                    }
                }
            };
            out.push((
                format!("if (!{}.current) return;\n{body}", self.n.tracked_ref),
                deps.join(", "),
            ));
        }
        out
    }

    fn connect_body(&mut self, connect: ConnectSide<'g, 'c>, hook: &mut String) -> ModuleParts {
        let plan = connect.plan;
        let in_body = |span: Span| {
            plan.statements
                .iter()
                .any(|outer| outer.start <= span.start && span.end <= outer.end)
        };
        for statement in &plan.statements {
            hook.push_str(&self.connect_rewrite.apply(connect.input.source, *statement));
            hook.push('\n');
        }
        self.diagnostics.extend(plan.diagnostics.iter().cloned());
        let mut seen = HashSet::new();
        for diagnostic in &self.connect_rewrite.diagnostics {
            if in_body(diagnostic.span)
                && seen.insert((diagnostic.span, diagnostic.message.clone()))
            {
                self.diagnostics.push(diagnostic.clone());
            }
        }
        let module_refs: Vec<(Span, SymbolId)> = self
            .connect_rewrite
            .module_refs
            .iter()
            .filter(|(span, _)| in_body(*span))
            .copied()
            .collect();
        module::module_parts(
            connect.program,
            connect.scoping,
            connect.input.source,
            connect.input.path,
            (connect.input.span, "connect"),
            module_refs,
            &mut self.diagnostics,
        )
    }

    fn merge_parts(
        &mut self,
        connect: ConnectSide<'g, 'c>,
        machine: ModuleParts,
        from_connect: ModuleParts,
        hook_module_names: &HashSet<String>,
    ) -> ModuleParts {
        let machine_names: HashSet<String> = machine.names().map(ToString::to_string).collect();
        let machine_globals: HashSet<String> = self
            .scoping
            .root_unresolved_references()
            .keys()
            .map(ToString::to_string)
            .collect();
        let connect_globals: HashSet<String> = connect
            .scoping
            .root_unresolved_references()
            .keys()
            .map(ToString::to_string)
            .collect();
        let mut collisions: Vec<String> = Vec::new();
        let mut merged = machine;
        for import in from_connect.imports {
            match merged
                .imports
                .iter()
                .find(|existing| existing.local == import.local)
            {
                Some(existing) if *existing == import => {}
                Some(_) => collisions.push(import.local),
                None if machine_names.contains(&import.local) => collisions.push(import.local),
                None => merged.imports.push(import),
            }
        }
        for statement in from_connect.statements {
            let clashing: Vec<String> = statement
                .names
                .iter()
                .filter(|name| machine_names.contains(*name))
                .cloned()
                .collect();
            if clashing.is_empty() {
                merged.statements.push(statement);
            } else {
                collisions.extend(clashing);
            }
        }
        let connect_names: Vec<String> = merged
            .names()
            .filter(|name| !machine_names.contains(*name))
            .map(ToString::to_string)
            .collect();
        collisions.extend(
            machine_names
                .iter()
                .filter(|name| connect_globals.contains(*name))
                .cloned(),
        );
        collisions.extend(
            connect_names
                .iter()
                .filter(|name| machine_globals.contains(*name))
                .cloned(),
        );
        collisions.sort();
        collisions.dedup();
        for name in collisions {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!("\"{name}\" declared differently in the machine and connect modules"),
                Span::default(),
            ));
        }
        for name in &connect.plan.body_names {
            if hook_module_names.contains(name) || machine_globals.contains(name) {
                self.diagnostics.push(Diagnostic::unsupported_construct(
                    &format!(
                        "connect local \"{name}\" that shadows a name the machine implementations use"
                    ),
                    Span::default(),
                ));
            }
        }
        merged
    }

    fn inline_function(&self, span: Span) -> FunctionIr {
        let body = inline_body(self.program, span).unwrap_or((span, true));
        FunctionIr {
            span,
            params: Vec::new(),
            body: body.0,
            concise: body.1,
            sends: Vec::new(),
            timers: Vec::new(),
        }
    }

    fn reads_initial(&self, key: &str) -> bool {
        self.render
            .initials
            .iter()
            .chain(self.event.initials.iter())
            .chain(self.connect_rewrite.initials.iter())
            .any(|(_, read)| read == key)
    }

    fn uses_dynamic_set(&self) -> bool {
        !self.render.dynamic_sets.is_empty()
            || !self.event.dynamic_sets.is_empty()
            || !self.connect_rewrite.dynamic_sets.is_empty()
    }

    fn initial_state(
        &self,
        hook: &mut String,
        key: &str,
        local: &BindableLocal,
        initial: String,
    ) -> String {
        if !self.reads_initial(key) {
            return format!("() => {initial}");
        }
        let _ = writeln!(
            hook,
            "const [{}] = {}(() => {initial});",
            local.names.initial, self.n.react.use_state
        );
        local.names.initial.clone()
    }

    fn prelude_locals(&self, function: &FunctionIr, prelude: &[Span]) -> Vec<String> {
        let Some(scope) = self
            .functions
            .by_span
            .get(&function.span)
            .and_then(|node| {
                destructured(node, self.scoping)
                    .first()
                    .map(|(_, symbol)| *symbol)
            })
            .map(|symbol| self.scoping.symbol_scope_id(symbol))
        else {
            return Vec::new();
        };
        self.scoping
            .iter_bindings_in(scope)
            .filter(|symbol| {
                let declared = self.scoping.symbol_span(*symbol);
                prelude
                    .iter()
                    .any(|outer| outer.start <= declared.start && declared.end <= outer.end)
            })
            .map(|symbol| self.scoping.symbol_name(symbol).to_string())
            .collect()
    }

    fn in_spliced(&self, span: Span) -> bool {
        self.spliced
            .iter()
            .any(|outer| outer.start <= span.start && span.end <= outer.end)
    }

    fn create_scope(&self) -> String {
        let r = &self.n.react;
        format!(
            "function {name}(props) {{\nconst getRootNode = () => props.getRootNode?.() ?? document;\nconst getDoc = () => {get_document}(getRootNode());\nreturn {{\n...props,\ngetRootNode,\ngetDoc,\ngetWin: () => getDoc().defaultView ?? window,\ngetActiveElement: () => {get_active_element}(getRootNode()),\nisActiveElement: {is_active_element},\ngetById: (id) => getRootNode().getElementById(id),\nquery: (selector) => getRootNode().querySelector(selector) ?? null,\nqueryAll: (selector) => Array.from(getRootNode().querySelectorAll(selector)),\nselector: (part) => `[${{part.attr}}=\"${{props.id}}\"]`\n}};\n}}",
            name = self.n.create_scope,
            get_document = r.get_document,
            get_active_element = r.get_active_element,
            is_active_element = r.is_active_element,
        )
    }

    fn reconcile_effects(&self) -> String {
        format!(
            "function {name}(getEffects) {{\nconst stale = [];\nfor (const record of getEffects()) {{\nif (!record.deps) continue;\nconst next = record.deps.map((dep) => dep());\nif (!next.some((value, index) => !{is_equal}(record.values[index], value))) continue;\nrecord.values = next;\nif (record.pending) continue;\nrecord.pending = true;\nstale.push(record);\n}}\nif (stale.length === 0) return;\nqueueMicrotask(() => {{\nfor (const record of stale) {{\nrecord.pending = false;\nif (!getEffects().has(record)) continue;\nrecord.cleanup?.(\"restart\");\nconst cleanup = record.setup();\nrecord.cleanup = typeof cleanup === \"function\" ? cleanup : undefined;\n}}\n}});\n}}",
            name = self.n.reconcile_effects,
            is_equal = self.n.react.is_equal,
        )
    }

    fn uses_service_facade(&self) -> bool {
        let Some(connect) = &self.connect else {
            return false;
        };
        if connect.input.expose_service {
            return true;
        }
        self.connect_rewrite.services.iter().any(|span| {
            connect
                .plan
                .statements
                .iter()
                .any(|outer| outer.start <= span.start && span.end <= outer.end)
        })
    }

    fn service_facade(&self) -> String {
        let n = &self.n;
        let mut context_get = String::new();
        let mut context_set = String::new();
        for (key, local) in &self.bindables {
            let _ = writeln!(
                context_get,
                "case {}: return {}.current;",
                js_string(key),
                local.names.reference
            );
            let _ = writeln!(
                context_set,
                "case {}: {}({}); return;",
                js_string(key),
                local.names.setter,
                n.value
            );
        }
        let mut computed_get = String::new();
        for computed in &self.ir.computed {
            let names = &self.computed[&computed.name];
            let argument = if names.takes_event {
                format!("{}.current", n.event_ref)
            } else {
                String::new()
            };
            let _ = writeln!(
                computed_get,
                "case {}: return {}({argument});",
                js_string(&computed.name),
                names.name
            );
        }
        let (refs_get, refs_set) = match self.memo {
            MemoMode::Manual => (
                format!("{}.current[{}]", n.refs, n.key),
                format!("{}.current[{}] = {}", n.refs, n.key, n.value),
            ),
            MemoMode::Compiler => (
                format!("{}({}, {})", n.ref_helpers.get, n.refs, n.key),
                format!("{}({}, {}, {})", n.ref_helpers.set, n.refs, n.key, n.value),
            ),
        };
        let state = format!("{}.current", n.state_ref);
        let has_tag = self.has_tag(&state);
        let matches = self.matches(&state);
        format!(
            "{{\nstate: {{\nget: () => {state},\nmatches: {matches},\nhasTag: {has_tag}\n}},\nsend: {send},\ncontext: {{\nget: ({key}) => {{\nswitch ({key}) {{\n{context_get}}}\n}},\nset: ({key}, {value}) => {{\nswitch ({key}) {{\n{context_set}}}\n}}\n}},\nrefs: {{\nget: ({key}) => {refs_get},\nset: ({key}, {value}) => {{\n{refs_set};\n}}\n}},\ncomputed: ({key}) => {{\nswitch ({key}) {{\n{computed_get}}}\n}},\nprop: ({key}) => {props_ref}.current[{key}]\n}}",
            send = n.send,
            key = n.key,
            value = n.value,
            props_ref = n.props_ref,
        )
    }

    fn has_tag(&self, state: &str) -> String {
        let n = &self.n;
        let tags = self.ir.tags();
        if tags.is_empty() {
            return "() => false".to_string();
        }
        let cases: String = tags
            .iter()
            .map(|tag| {
                let checks: Vec<String> = self
                    .ir
                    .leaves_with_tag(tag)
                    .iter()
                    .map(|name| format!("{state} === {}", js_string(name)))
                    .collect();
                let checks = if checks.is_empty() {
                    "false".to_string()
                } else {
                    checks.join(" || ")
                };
                format!("case {}: return {checks};\n", js_string(tag))
            })
            .collect();
        format!(
            "({}) => {{\nswitch ({}) {{\n{cases}default: return false;\n}}\n}}",
            n.tag, n.tag
        )
    }

    fn matches(&self, state: &str) -> String {
        let values = &self.n.values;
        if self.ir.has_compound_states() {
            format!(
                "(...{values}) => {values}.some((value) => {state} === value || {state}.startsWith(`${{value}}.`))"
            )
        } else {
            format!("(...{values}) => {values}.includes({state})")
        }
    }

    fn service(&self) -> String {
        let n = &self.n;
        let mut context_get = String::new();
        let mut context_set = String::new();
        for (key, local) in &self.bindables {
            let _ = writeln!(
                context_get,
                "case {}: return {};",
                js_string(key),
                local.names.value
            );
            let _ = writeln!(
                context_set,
                "case {}: {}({}); return;",
                js_string(key),
                local.names.setter,
                n.value
            );
        }
        let has_tag = self.has_tag(&n.state);
        let matches = self.matches(&n.state);
        format!(
            "{{\nstate: {{\nget: () => {state},\nmatches: {matches},\nhasTag: {has_tag}\n}},\nsend: {send},\ncontext: {{\nget: ({key}) => {{\nswitch ({key}) {{\n{context_get}}}\n}},\nset: ({key}, {value}) => {{\nswitch ({key}) {{\n{context_set}}}\n}}\n}},\nprop: ({key}) => {props}[{key}],\nscope: {scope}\n}}",
            state = n.state,
            send = n.send,
            key = n.key,
            value = n.value,
            props = n.props,
            scope = n.scope,
        )
    }
}

struct SendPreludes {
    memo: MemoMode,
    memoized: String,
    per_render: String,
    inline: String,
    transition_ref_declaration: String,
    transition_ref_sync: String,
}

fn memoize_machine(
    hook: &str,
    machine: std::ops::Range<usize>,
    send: &SendPreludes,
    names: &[String],
    render_locals: &[String],
    (use_ref, use_state): (&str, &str),
    refs: &str,
) -> String {
    let memo = send.memo;
    let (before, body, after) = (
        &hook[..machine.start],
        &hook[machine.clone()],
        &hook[machine.end..],
    );
    let reads_render_locals = render_locals
        .iter()
        .any(|local| !names.contains(local) && references(body, local));
    if memo == MemoMode::Compiler && !reads_render_locals {
        let before = before.replacen(&send.transition_ref_declaration, "", 1);
        let after = after.replacen(&send.transition_ref_sync, "", 1);
        return format!("{before}{}{body}{after}", send.inline);
    }
    let before_without_transition = before.replacen(&send.transition_ref_declaration, "", 1);
    let after_without_sync = after.replacen(&send.transition_ref_sync, "", 1);
    let (before_moved, machine_refs, moved) = machine_only_refs(
        &before_without_transition,
        &after_without_sync,
        use_ref,
        refs,
    );
    let factory = format!("{machine_refs}{}{body}", send.memoized);
    if memo == MemoMode::Compiler
        || render_locals
            .iter()
            .any(|local| !names.contains(local) && references(&factory, local))
    {
        return format!(
            "{}{}{}{}",
            &hook[..machine.start],
            send.per_render,
            &hook[machine.clone()],
            &hook[machine.end..]
        );
    }
    let exported: Vec<&str> = names
        .iter()
        .chain(moved.iter())
        .filter(|name| references(&after_without_sync, name))
        .map(String::as_str)
        .collect();
    let exported = exported.join(", ");
    format!(
        "{before_moved}const [[{exported}]] = {use_state}(() => {{\n{factory}return [{exported}];\n}});\n{after_without_sync}"
    )
}

fn machine_only_refs(
    before: &str,
    after: &str,
    use_ref: &str,
    shared: &str,
) -> (String, String, Vec<String>) {
    let prefix = format!(" = {use_ref}(");
    let mut kept = String::new();
    let mut moved = String::new();
    let mut moved_shared = Vec::new();
    let lines: Vec<&str> = before.split_inclusive('\n').collect();
    for (index, line) in lines.iter().enumerate() {
        let declaration = line
            .strip_prefix("const ")
            .and_then(|rest| rest.strip_suffix(");\n"))
            .and_then(|rest| rest.split_once(&prefix))
            .filter(|(name, _)| {
                name.chars()
                    .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '$')
            });
        let Some((name, initial)) = declaration else {
            kept.push_str(line);
            continue;
        };
        let elsewhere = lines
            .iter()
            .enumerate()
            .any(|(other, text)| other != index && references(text, name));
        if elsewhere || (name != shared && references(after, name)) {
            kept.push_str(line);
            continue;
        }
        if name == shared {
            moved_shared.push(name.to_string());
        }
        let initial = if initial.is_empty() {
            "undefined"
        } else {
            initial
        };
        let _ = writeln!(moved, "const {name} = {{ current: {initial} }};");
    }
    (kept, moved, moved_shared)
}

fn references(code: &str, name: &str) -> bool {
    let is_identifier = |c: char| c.is_ascii_alphanumeric() || c == '_' || c == '$';
    code.match_indices(name).any(|(index, _)| {
        let previous = code[..index].chars().next_back();
        let next = code[index + name.len()..].chars().next();
        let string_literal = previous == Some('"') && next == Some('"');
        let member = previous == Some('.') && !code[..index].ends_with("...");
        !previous.is_some_and(is_identifier)
            && !member
            && !next.is_some_and(is_identifier)
            && !string_literal
    })
}

fn alias(imported: &str, local: &str) -> String {
    if imported == local {
        local.to_string()
    } else {
        format!("{imported} as {local}")
    }
}

fn params_object(node: &FunctionNode<'_>) -> Option<SymbolId> {
    match &node.params.items.first()?.pattern {
        BindingPattern::BindingIdentifier(id) => Some(id.symbol_id()),
        _ => None,
    }
}

fn destructured(node: &FunctionNode<'_>, scoping: &Scoping) -> Vec<(String, SymbolId)> {
    let Some(param) = node.params.items.first() else {
        return Vec::new();
    };
    match &param.pattern {
        BindingPattern::ObjectPattern(pattern) => rewrite::object_pattern_bindings(pattern),
        BindingPattern::BindingIdentifier(id) => {
            let Some(body) = node.body else {
                return Vec::new();
            };
            let mut finder = rewrite::ParamsObjectFinder::new(scoping, id.symbol_id());
            oxc_ast_visit::Visit::visit_function_body(&mut finder, body);
            finder
                .patterns
                .into_iter()
                .flat_map(|pattern| pattern.into_iter())
                .collect()
        }
        _ => Vec::new(),
    }
}

fn spliced_functions(ir: &MachineIr) -> Vec<&FunctionIr> {
    let mut functions: Vec<&FunctionIr> = Vec::new();
    if let Some(context) = &ir.context {
        functions.push(&context.function);
    }
    if let InitialState::Dynamic { function } = &ir.initial_state {
        functions.push(function);
    }
    if let Some(refs) = &ir.refs {
        functions.push(&refs.function);
    }
    functions.extend(ir.computed.iter().map(|computed| &computed.function));
    functions.extend(
        ir.implementations
            .guards
            .iter()
            .map(|guard| &guard.function),
    );
    functions.extend(
        ir.implementations
            .actions
            .iter()
            .map(|action| &action.function),
    );
    functions.extend(
        ir.implementations
            .effects
            .iter()
            .map(|effect| &effect.function),
    );
    if let Some(watch) = &ir.watch {
        functions.push(&watch.function);
    }
    functions
}

fn inline_guard_spans(ir: &MachineIr) -> Vec<Span> {
    fn collect(guard: &GuardIr, out: &mut Vec<Span>) {
        match guard {
            GuardIr::Inline(span) => {
                if !out.contains(span) {
                    out.push(*span);
                }
            }
            GuardIr::Named(_) => {}
            GuardIr::And(guards) | GuardIr::Or(guards) => {
                guards.iter().for_each(|guard| collect(guard, out));
            }
            GuardIr::Not(guard) => collect(guard, out),
        }
    }
    let mut out = Vec::new();
    let transitions = ir
        .on
        .iter()
        .chain(ir.states.iter().flat_map(|state| state.on.iter()))
        .flat_map(|event| event.transitions.iter());
    for transition in transitions {
        if let Some(guard) = &transition.guard {
            collect(guard, &mut out);
        }
        for guard in transition.actions.guards() {
            collect(guard, &mut out);
        }
    }
    let lifecycle = [&ir.entry, &ir.exit].into_iter().chain(
        ir.states
            .iter()
            .flat_map(|state| [&state.entry, &state.exit]),
    );
    for actions in lifecycle {
        for guard in actions.guards() {
            collect(guard, &mut out);
        }
    }
    out
}

fn inline_body(program: &Program<'_>, span: Span) -> Option<(Span, bool)> {
    use oxc_ast::ast::{ArrowFunctionExpression, Function};
    use oxc_ast_visit::Visit;
    use oxc_syntax::scope::ScopeFlags;

    struct Finder {
        span: Span,
        found: Option<(Span, bool)>,
    }
    impl<'a> Visit<'a> for Finder {
        fn visit_arrow_function_expression(&mut self, arrow: &ArrowFunctionExpression<'a>) {
            if arrow.span == self.span {
                self.found = Some(match arrow.get_expression() {
                    Some(expression) => (oxc_span::GetSpan::span(expression), true),
                    None => (oxc_span::GetSpan::span(&arrow.body), false),
                });
                return;
            }
            oxc_ast_visit::walk::walk_arrow_function_expression(self, arrow);
        }
        fn visit_function(&mut self, function: &Function<'a>, flags: ScopeFlags) {
            if function.span == self.span {
                self.found = function.body.as_ref().map(|body| (body.span, false));
                return;
            }
            oxc_ast_visit::walk::walk_function(self, function, flags);
        }
    }
    let mut finder = Finder { span, found: None };
    finder.visit_program(program);
    finder.found
}

const RESERVED: &[&str] = &[
    "arguments",
    "await",
    "break",
    "case",
    "catch",
    "class",
    "const",
    "continue",
    "debugger",
    "default",
    "delete",
    "do",
    "else",
    "enum",
    "eval",
    "export",
    "extends",
    "false",
    "finally",
    "for",
    "function",
    "if",
    "implements",
    "import",
    "in",
    "instanceof",
    "interface",
    "let",
    "new",
    "null",
    "package",
    "private",
    "protected",
    "public",
    "return",
    "static",
    "super",
    "switch",
    "this",
    "throw",
    "true",
    "try",
    "typeof",
    "undefined",
    "var",
    "void",
    "while",
    "with",
    "yield",
];
