use std::path::{Path, PathBuf};

use oxc_span::Span;
use zag_compiler::{
    DiagnosticCode, GuardIr, InitialState, MachineIr, MachineLoader, build_machine_ir,
    build_machine_ir_from_source,
};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn dump(specifier: &str) -> String {
    let loaded = MachineLoader::new()
        .load(&package_root(), specifier)
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    ir.dump(&loaded.machine_module.source)
}

fn build(config: &str) -> Result<MachineIr, Vec<zag_compiler::Diagnostic>> {
    let source = format!("var machine = createMachine({config});");
    let start = source.find('{').unwrap() as u32;
    let end = source.rfind('}').unwrap() as u32 + 1;
    build_machine_ir_from_source(&source, Span::new(start, end))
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
fn dumps_tabs() {
    insta::assert_snapshot!(dump("@zag-js/tabs"));
}

#[test]
fn dumps_popover() {
    insta::assert_snapshot!(dump("@zag-js/popover"));
}

#[test]
fn tabs_value_is_controlled_by_the_value_prop() {
    let loaded = MachineLoader::new()
        .load(&package_root(), "@zag-js/tabs")
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    let value = ir.bindable("value").unwrap();
    assert_eq!(value.controlled_by.as_deref(), Some("value"));
    assert!(value.on_change.is_some());
    assert!(!value.sync);
    let focused = ir.bindable("focusedValue").unwrap();
    assert_eq!(focused.controlled_by, None);
    assert!(focused.sync);
    assert_eq!(
        loaded.machine_module.slice(focused.default_value.unwrap()),
        "prop(\"value\") || prop(\"defaultValue\")"
    );
    assert!(matches!(
        &ir.initial_state,
        InitialState::Static { state, .. } if state == "idle"
    ));
}

#[test]
fn reads_hand_written_machine_shapes() {
    let ir = build(
        r#"{
  initialState: ({ prop }) => (prop("open") ? "open" : "closed"),
  props: ({ props }) => ({ size: 1, ...props, nested: { a: 1, ...props.nested } }),
  context: ({ bindable }) => ({
    count: bindable(() => ({ defaultValue: 0, isEqual: (a, b) => a === b, hash: (v) => String(v) })),
  }),
  states: {
    closed: { on: { OPEN: { target: "open", guard: ({ prop }) => !prop("disabled") } } },
    open: { on: { CLOSE: [{ guard: "isControlled" }, { target: "closed", reenter: true }] } },
  },
  implementations: { guards: { isControlled: ({ prop }) => prop("open") != null } },
}"#,
    )
    .unwrap();
    assert!(matches!(ir.initial_state, InitialState::Dynamic { .. }));
    let props = ir.props.as_ref().unwrap();
    assert_eq!(props.defaults.len(), 1);
    assert_eq!(props.overrides[0].key, "nested");
    let count = ir.bindable("count").unwrap();
    assert!(count.is_equal.is_some() && count.hash.is_some());
    let open = &ir.state("closed").unwrap().on[0].transitions[0];
    assert!(matches!(open.guard, Some(GuardIr::Inline(_))));
    let close = &ir.state("open").unwrap().on[0].transitions;
    assert_eq!(close.len(), 2);
    assert!(close[1].reenter);
}

#[test]
fn reports_unknown_targets() {
    assert_eq!(
        messages(
            r#"{ initialState() { return "a"; }, states: { b: { on: { GO: { target: "c" } } } } }"#
        ),
        [
            "unsupported construct: target \"a\" that is not a top-level state",
            "unsupported construct: target \"c\" that is not a top-level state",
        ]
    );
}

#[test]
fn reports_unsupported_shapes_without_panicking() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  context: ({ bindable }) => ({ plain: 1, spy: bindable(() => ({ defaultValue: 1, extra: 2 })) }),
  states: { a: { initial: "x", on: { GO: { target: "a", actions: [fn] } } } },
  unknown: true,
}"#
        ),
        [
            "unsupported construct: context \"plain\" that is not a bindable(() => ({ ... })) call",
            "unsupported construct: bindable param \"extra\"",
            "unsupported construct: nested state key \"initial\"",
            "unsupported construct: action that is not a string literal",
            "unsupported construct: machine config key \"unknown\"",
        ]
    );
    assert_eq!(
        messages("{ states: {} }"),
        ["unsupported construct: machine without initialState"]
    );
}

#[test]
fn captures_tabs_implementations_refs_and_watch() {
    let loaded = MachineLoader::new()
        .load(&package_root(), "@zag-js/tabs")
        .unwrap();
    let source = &loaded.machine_module;
    let ir = build_machine_ir(&loaded).unwrap();

    let guard = ir.implementations.guard("selectOnFocus").unwrap();
    assert!(guard.function.concise && !guard.method);
    assert_eq!(guard.function.params, ["prop"]);
    assert_eq!(
        source.slice(guard.function.body),
        "prop(\"activationMode\") === \"automatic\""
    );

    let action = ir.implementations.action("clearValue").unwrap();
    assert!(action.method && !action.function.concise);
    assert_eq!(action.function.params, ["context"]);
    assert_eq!(
        source.slice(action.function.body),
        "{\n        context.set(\"value\", null);\n      }"
    );

    let refs = ir.refs.as_ref().unwrap();
    assert_eq!(
        refs.entries
            .iter()
            .map(|entry| entry.key.as_str())
            .collect::<Vec<_>>(),
        ["indicatorCleanup", "prevValue"]
    );

    let watch = ir.watch.as_ref().unwrap();
    assert_eq!(
        watch.function.params,
        ["context", "prop", "track", "action"]
    );
    let deps: Vec<_> = watch.tracks[1]
        .deps
        .iter()
        .map(|dep| source.slice(*dep))
        .collect();
    assert_eq!(deps, ["prop(\"dir\")", "prop(\"orientation\")"]);
    assert_eq!(
        watch.tracks[1].actions.as_deref(),
        Some(&["syncIndicatorRect".to_string()][..])
    );
}

#[test]
fn reads_computed_and_free_form_track_callbacks() {
    let ir = build(
        r#"{
  initialState: () => "idle",
  computed: {
    isRtl: ({ prop }) => prop("dir") === "rtl",
    label({ computed, context }) { return computed("isRtl") ? context.get("a") : ""; },
  },
  watch({ track, send, context }) {
    track([() => context.hash("value")], () => { send({ type: "CHANGE" }); });
    track([() => context.get("anchor")], () => {
      if (!context.get("anchor")) return;
      action(["reposition"]);
    });
  },
  states: { idle: {} },
}"#,
    )
    .unwrap();
    assert_eq!(ir.computed.len(), 2);
    assert!(ir.computed("isRtl").unwrap().function.concise);
    let label = ir.computed("label").unwrap();
    assert!(label.method);
    assert_eq!(label.function.params, ["computed", "context"]);
    let tracks = &ir.watch.as_ref().unwrap().tracks;
    assert_eq!(tracks.len(), 2);
    assert!(tracks.iter().all(|track| track.actions.is_none()));
}

#[test]
fn reports_unsupported_implementation_shapes() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  refs: () => { const x = 1; return { x }; },
  watch({ track }) {
    const y = 1;
    track(deps, () => {});
    track([() => { return 1; }], (value) => {});
    track([() => prop("open")], () => action(["missing"]));
    other();
  },
  computed: { bad: 1 },
  implementations: {
    guards: { async: async () => true },
    actions: { imported },
    services: {},
  },
  states: { a: { on: { GO: { guard: "nope", actions: ["gone"] } } } },
}"#
        ),
        [
            "unsupported construct: statements before the return in refs",
            "unsupported construct: statement in watch other than a track call",
            "unsupported construct: track deps that are not an array literal",
            "unsupported construct: track dep that is not a parameterless concise arrow",
            "unsupported construct: track callback with parameters",
            "unsupported construct: statement in watch other than a track call",
            "unsupported construct: computed \"bad\" that is not a synchronous function",
            "unsupported construct: guard \"async\" that is not a synchronous function",
            "unsupported construct: action \"imported\" that is not a synchronous function",
            "unsupported construct: implementations key \"services\"",
            "unsupported construct: guard \"nope\" without an implementation",
            "unsupported construct: action \"gone\" without an implementation",
            "unsupported construct: action \"missing\" without an implementation",
        ]
    );
}
