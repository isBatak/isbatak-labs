use std::path::Path;

use oxc_span::Span;
use zag_compiler::{
    Diagnostic, DiagnosticCode, MachineIr, MachineLoader, build_machine_ir_from_source,
};

fn build(config: &str) -> Result<MachineIr, Vec<Diagnostic>> {
    let head = "var machine = createMachine(";
    let source = format!("{head}{config});");
    let start = head.len() as u32;
    build_machine_ir_from_source(&source, Span::new(start, start + config.len() as u32))
}

fn messages(config: &str) -> Vec<String> {
    build(config)
        .unwrap_err()
        .iter()
        .map(|diagnostic| {
            assert_eq!(diagnostic.code, DiagnosticCode::UnsupportedConstruct);
            diagnostic.message.clone()
        })
        .collect()
}

#[test]
fn reports_getters_setters_and_duplicate_keys() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  props: ({ props }) => ({ get size() { return 1; }, ...props }),
  states: { a: { on: { GO: { target: "a" }, GO: { target: "a" } } }, a: {} },
  implementations: {
    actions: { get lazy() { return () => {}; }, set lazy(v) {} },
    guards: { ok: () => true, ok: () => false },
  },
}"#
        ),
        [
            "unsupported construct: getter or setter in props",
            "unsupported construct: duplicate key \"a\" in states",
            "unsupported construct: duplicate key \"GO\" in on",
            "unsupported construct: getter or setter in action",
            "unsupported construct: getter or setter in action",
            "unsupported construct: duplicate key \"ok\" in guard",
        ]
    );
}

#[test]
fn reports_parameters_the_runtime_does_not_pass() {
    assert_eq!(
        messages(
            r#"{
  props: ({ props, prop }) => ({ ...props }),
  initialState: ({ prop, context }) => "a",
  context: ({ bindable, send }) => ({}),
  computed: { label: ({ prop, send }) => prop("x") },
  refs: ({ prop, scope }) => ({}),
  states: { a: { on: { GO: { guard: ({ watchEffect }) => true } } } },
  implementations: {
    actions: { run({ watchEffect }) {} },
    effects: { keep({ scope, bindable }) {} },
    guards: { fallback({ prop } = {}) { return true; } },
  },
}"#
        ),
        [
            "unsupported construct: parameter \"prop\" in props, which the runtime does not pass",
            "unsupported construct: parameter \"context\" in initialState, which the runtime does not pass",
            "unsupported construct: parameter \"send\" in context, which the runtime does not pass",
            "unsupported construct: parameter \"send\" in computed \"label\", which the runtime does not pass",
            "unsupported construct: parameter \"scope\" in refs, which the runtime does not pass",
            "unsupported construct: parameter \"watchEffect\" in inline guard, which the runtime does not pass",
            "unsupported construct: parameter \"watchEffect\" in action \"run\", which the runtime does not pass",
            "unsupported construct: parameter \"bindable\" in effect \"keep\", which the runtime does not pass",
            "unsupported construct: default value for guard \"fallback\" parameter",
        ]
    );
}

#[test]
fn reports_this_arguments_and_super_in_inlined_functions() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  states: { a: { on: { GO: { guard: function () { return this.ok; } } } } },
  implementations: {
    actions: {
      log() { console.log(arguments); },
      nested({ context }) { const f = () => this.x; f(); },
      parent() { super.parent(); },
      fine({ context }) {
        function own() { return this && arguments; }
        class Box { get() { return this; } }
        own(); new Box();
      },
    },
  },
}"#
        ),
        [
            "unsupported construct: this in inline guard",
            "unsupported construct: arguments in action \"log\"",
            "unsupported construct: this in action \"nested\"",
            "unsupported construct: super in action \"parent\"",
        ]
    );
}

#[test]
fn reports_inline_guards_that_are_not_synchronous_functions() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  states: { a: { on: { GO: [{ guard: async () => true }, { guard: (params) => true }] } } },
}"#
        ),
        [
            "unsupported construct: inline guard that is not a synchronous function",
            "unsupported construct: inline guard parameter that is not destructured",
        ]
    );
}

#[test]
fn reports_config_spans_outside_the_module_as_invariants() {
    let source = "var machine = createMachine({});";
    for span in [Span::new(10, 400), Span::new(40, 50), Span::new(20, 10)] {
        let diagnostics = build_machine_ir_from_source(source, span).unwrap_err();
        assert_eq!(diagnostics.len(), 1);
        assert_eq!(diagnostics[0].code, DiagnosticCode::Invariant);
    }
    let multibyte = "var é = createMachine({});";
    let diagnostics = build_machine_ir_from_source(multibyte, Span::new(5, 20)).unwrap_err();
    assert_eq!(diagnostics[0].code, DiagnosticCode::Invariant);
}

#[test]
fn never_panics_on_truncated_or_shifted_machine_configs() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    for specifier in ["@zag-js/tabs", "@zag-js/popover", "@zag-js/tooltip"] {
        let loaded = MachineLoader::new().load(&root, specifier).unwrap();
        let source = &loaded.machine_module.source;
        let config = loaded.machine_config;
        let len = source.len() as u32;
        let mut spans = Vec::new();
        for end in (config.start..=config.end).step_by(13) {
            spans.push(Span::new(config.start, end));
        }
        for start in (config.start..config.end).step_by(29) {
            spans.push(Span::new(start, config.end));
        }
        spans.push(Span::new(0, len));
        spans.push(Span::new(config.start, len + 1));
        for span in spans {
            if let Err(diagnostics) = build_machine_ir_from_source(source, span) {
                assert!(!diagnostics.is_empty(), "{specifier} {span:?}");
                for diagnostic in diagnostics {
                    assert!(
                        diagnostic.span.end <= len.max(span.end),
                        "{specifier} {span:?}"
                    );
                }
            }
        }
    }
}

fn build_with_prelude(prelude: &str, config: &str) -> Result<MachineIr, Vec<Diagnostic>> {
    let head = format!("{prelude}\nvar machine = createMachine(");
    let source = format!("{head}{config});");
    let start = head.len() as u32;
    build_machine_ir_from_source(&source, Span::new(start, start + config.len() as u32))
}

const SHARED_TRANSITIONS: &str = r#"var openTransitions = [
  { guard: "isControlled", actions: ["notify"] },
  { target: "open", actions: ["notify"] }
];
var closeTransition = { target: "closed" };"#;

#[test]
fn reads_module_level_transition_constants() {
    let ir = build_with_prelude(
        SHARED_TRANSITIONS,
        r#"{
  initialState: () => "closed",
  states: {
    closed: { on: { OPEN: openTransitions } },
    open: { on: { OPEN: openTransitions, CLOSE: closeTransition } },
  },
  implementations: { guards: { isControlled: () => false }, actions: { notify() {} } },
}"#,
    )
    .unwrap();
    let closed = &ir.states[0].on[0];
    assert_eq!(closed.event, "OPEN");
    assert_eq!(closed.transitions.len(), 2);
    assert_eq!(closed.transitions[1].target.as_deref(), Some("open"));
    assert_eq!(ir.states[1].on[0].transitions, closed.transitions);
    assert_eq!(
        ir.states[1].on[1].transitions[0].target.as_deref(),
        Some("closed")
    );
}

#[test]
fn reports_transition_constants_used_elsewhere() {
    let messages: Vec<String> = build_with_prelude(
        SHARED_TRANSITIONS,
        r#"{
  initialState: () => "closed",
  states: { closed: { on: { OPEN: openTransitions, CLOSE: closeTransition } } },
  implementations: { actions: { notify() { openTransitions.push(closeTransition); } } },
}"#,
    )
    .unwrap_err()
    .into_iter()
    .map(|diagnostic| diagnostic.message)
    .collect();
    assert_eq!(
        messages,
        [
            "unsupported construct: transition that is not an object literal",
            "unsupported construct: transition that is not an object literal",
        ]
    );
}

#[test]
fn reports_unsupported_compound_states_bindable_factories_and_params_objects() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  context: ({ bindable }) => ({
    count: bindable(() => {
      const start = 1;
      return { defaultValue: start, onChange: () => start };
    }),
    empty: bindable(() => {
      const start = 1;
      return { value: undefined };
    }),
  }),
  states: {
    a: { states: { x: {} }, on: { GO: { target: "a.y" } } },
    b: { initial: "z", states: { x: {} } },
    "c.d": {},
  },
  implementations: {
    actions: {
      log(params) {
        console.log(params);
      },
    },
  },
}"#
        ),
        [
            "unsupported construct: bindable \"count\" factory local \"start\" read outside defaultValue",
            "unsupported construct: statements in bindable \"empty\" factory without a defaultValue",
            "unsupported construct: child states in \"a\" without an initial",
            "unsupported construct: initial \"z\" that is not a child state",
            "unsupported construct: state name \"c.d\"",
            "unsupported construct: use of action \"log\" parameter \"params\" other than const { ... } = params",
            "unsupported construct: target \"a.y\" that is not a state",
        ]
    );
}
