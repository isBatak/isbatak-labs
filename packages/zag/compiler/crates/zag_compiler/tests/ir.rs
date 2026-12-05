use std::path::{Path, PathBuf};

use oxc_span::Span;
use zag_compiler::{
    ActionsIr, CleanupIr, DiagnosticCode, GuardIr, InitialState, MachineIr, MachineLoader,
    TimerKind, build_machine_ir, build_machine_ir_from_source,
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
    build_module("", config).map(|(ir, _)| ir)
}

fn build_module(
    prelude: &str,
    config: &str,
) -> Result<(MachineIr, String), Vec<zag_compiler::Diagnostic>> {
    let head = format!("{prelude}\nvar machine = createMachine(");
    let source = format!("{head}{config});");
    let start = head.len() as u32;
    let end = start + config.len() as u32;
    build_machine_ir_from_source(&source, Span::new(start, end)).map(|ir| (ir, source))
}

fn messages(config: &str) -> Vec<String> {
    module_messages("", config)
}

fn module_messages(prelude: &str, config: &str) -> Vec<String> {
    build_module(prelude, config)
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
fn dumps_tooltip() {
    insta::assert_snapshot!(dump("@zag-js/tooltip"));
}

fn statechart(specifier: &str) -> String {
    let loaded = MachineLoader::new()
        .load(&package_root(), specifier)
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    serde_json::to_string_pretty(&ir.statechart(&loaded.machine_module.source)).unwrap()
}

#[test]
fn statechart_of_tabs() {
    insta::assert_snapshot!(statechart("@zag-js/tabs"));
}

#[test]
fn statechart_of_menu() {
    insta::assert_snapshot!(statechart("@zag-js/menu"));
}

#[test]
fn statechart_resolves_nested_targets_and_lists_root_transitions() {
    let (ir, source) = build_module(
        r#"import { createGuards } from "@zag-js/core"; var { not } = createGuards();"#,
        r#"{
  initialState: () => "open",
  on: { RESET: { target: "closed", actions: ["clear"] } },
  states: {
    closed: { on: { OPEN: { target: "open", guard: not("disabled") } } },
    open: {
      initial: "idle",
      tags: ["open"],
      entry: ["focus"],
      states: {
        idle: { on: { HOVER: { target: "hovered" } } },
        hovered: { on: { LEAVE: { target: "idle", reenter: true } } },
      },
    },
  },
  implementations: { guards: { disabled: () => false }, actions: { clear() {}, focus() {} } },
}"#,
    )
    .unwrap();
    insta::assert_snapshot!(serde_json::to_string_pretty(&ir.statechart(&source)).unwrap());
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
            "unsupported construct: target \"a\" that is not a state",
            "unsupported construct: target \"c\" that is not a state",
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
            "unsupported construct: action that is not a string literal",
            "unsupported construct: initial in \"a\" without child states",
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

const HELPERS: &str = r#"import { createGuards, setup } from "@zag-js/core";
var { and, not: negate } = createGuards();
var { guards, choose } = setup();
var { or } = guards;"#;

#[test]
fn reads_guard_combinators_choose_and_lifecycle() {
    let (ir, source) = build_module(
        HELPERS,
        r#"{
  initialState: () => "idle",
  entry: choose([{ guard: and("a", negate("b")), actions: ["focus"] }, { actions: ["noop"] }]),
  exit: ["noop"],
  effects: ["track"],
  on: {
    GO: [
      { guard: or("a", and(negate("b"), () => true)), target: "open", actions: choose({ guard: "a", actions: ["focus"] }) },
      { guard: negate("a"), target: "open" },
    ],
  },
  states: {
    idle: { tags: ["closed"], entry: ["noop"] },
    open: { tags: ["open", "focused"], entry: ["focus"], exit: ["noop"], effects: ["watched", "silent"] },
  },
  implementations: {
    guards: { a: () => true, b: () => false },
    actions: { focus() {}, noop() {} },
    effects: {
      track({ scope }) {
        if (!scope) return;
        const items = [1].map((item) => { return item; });
        return () => items.length;
      },
      silent() {
        function inner() { return 1; }
        inner();
        return;
      },
      concise: () => listen(),
      watched({ prop, watchEffect }) {
        return watchEffect([() => prop("modal"), () => prop("trap")], () => {
          if (!prop("modal")) return;
        });
      },
    },
  },
}"#,
    )
    .unwrap();

    let named = |name: &str| GuardIr::Named(name.to_string());
    let ActionsIr::Choose(entry) = &ir.entry else {
        panic!("expected choose()");
    };
    let branches = entry
        .branches
        .iter()
        .map(|branch| (branch.guard.clone(), branch.actions.clone()))
        .collect::<Vec<_>>();
    assert_eq!(
        branches,
        [
            (
                Some(GuardIr::And(vec![
                    named("a"),
                    GuardIr::Not(Box::new(named("b")))
                ])),
                vec!["focus".to_string()],
            ),
            (None, vec!["noop".to_string()]),
        ]
    );
    assert_eq!(ir.exit, ActionsIr::List(vec!["noop".to_string()]));
    assert_eq!(ir.effects, ["track"]);

    let transitions = &ir.on[0].transitions;
    let Some(GuardIr::Or(guards)) = &transitions[0].guard else {
        panic!("expected or()");
    };
    assert_eq!(guards[0], named("a"));
    let GuardIr::And(inner) = &guards[1] else {
        panic!("expected and()");
    };
    assert_eq!(inner[0], GuardIr::Not(Box::new(named("b"))));
    let GuardIr::Inline(inline) = inner[1] else {
        panic!("expected an inline guard");
    };
    assert_eq!(
        &source[inline.start as usize..inline.end as usize],
        "() => true"
    );
    assert!(matches!(transitions[0].actions, ActionsIr::Choose(_)));
    assert_eq!(
        transitions[1].guard,
        Some(GuardIr::Not(Box::new(named("a"))))
    );

    let open = ir.state("open").unwrap();
    assert_eq!(open.tags, ["open", "focused"]);
    assert_eq!(open.entry, ActionsIr::List(vec!["focus".to_string()]));
    assert_eq!(open.exit, ActionsIr::List(vec!["noop".to_string()]));
    assert_eq!(open.effects, ["watched", "silent"]);
    assert_eq!(ir.state("idle").unwrap().tags, ["closed"]);

    let effects = &ir.implementations;
    assert_eq!(
        effects.effect("track").unwrap().cleanup,
        CleanupIr::Returned
    );
    assert_eq!(effects.effect("silent").unwrap().cleanup, CleanupIr::None);
    assert_eq!(
        effects.effect("concise").unwrap().cleanup,
        CleanupIr::Returned
    );
    let CleanupIr::WatchEffect(watched) = &effects.effect("watched").unwrap().cleanup else {
        panic!("expected watchEffect");
    };
    let deps = watched
        .deps
        .iter()
        .map(|dep| &source[dep.start as usize..dep.end as usize])
        .collect::<Vec<_>>();
    assert_eq!(deps, [r#"prop("modal")"#, r#"prop("trap")"#]);
    assert!(watched.setup.params.is_empty());
    assert!(!watched.setup_returns);

    insta::assert_snapshot!(ir.dump(&source));
}

#[test]
fn reports_unsupported_combinators_choose_and_lifecycle() {
    assert_eq!(
        module_messages(
            HELPERS,
            r#"{
  initialState: () => "a",
  entry: pick(["x"]),
  exit: choose([{ target: "a", actions: ["noop"] }, "bad"]),
  effects: "track",
  on: {
    GO: [
      { guard: all("a", "b") },
      { guard: negate("a", "b") },
      { guard: and(...list) },
      { guard: or("a", 1) },
    ],
  },
  states: { a: { tags: [open], effects: ["gone"], entry: ["missing"] } },
  implementations: {
    guards: { a: () => true, b: () => true },
    actions: { noop() {} },
    effects: {
      misused({ watchEffect }) {
        const stop = watchEffect([() => 1], () => {});
        return stop;
      },
      badDeps({ watchEffect }) {
        return watchEffect([dep], (arg) => {});
      },
    },
  },
}"#
        ),
        [
            "unsupported construct: actions call that is not choose from setup()",
            "unsupported construct: choose branch key \"target\"",
            "unsupported construct: choose branch that is not an object literal",
            "unsupported construct: effects that are not an array literal",
            "unsupported construct: guard call that is not and/or/not from createGuards()",
            "unsupported construct: not() without exactly one guard",
            "unsupported construct: spread guard combinator argument",
            "unsupported construct: guard that is not a name or function",
            "unsupported construct: tag that is not a string literal",
            "unsupported construct: effect \"misused\" that uses watchEffect other than as its only return",
            "unsupported construct: watchEffect dep that is not a parameterless concise arrow",
            "unsupported construct: watchEffect setup with parameters",
            "unsupported construct: action \"missing\" without an implementation",
            "unsupported construct: effect \"gone\" without an implementation",
        ]
    );
}

#[test]
fn combinators_need_create_guards_bindings() {
    assert_eq!(
        messages(
            r#"{ initialState: () => "a", states: { a: { on: { GO: { guard: and("x", "y") } } } } }"#
        ),
        ["unsupported construct: guard call that is not and/or/not from createGuards()"]
    );
    assert_eq!(
        module_messages(
            r#"import { createGuards } from "./local"; var { and } = createGuards();"#,
            r#"{ initialState: () => "a", states: { a: { on: { GO: { guard: and("x", "y") } } } } }"#
        ),
        ["unsupported construct: guard call that is not and/or/not from createGuards()"]
    );
    let (ir, _) = build_module(
        r#"import { setup as s } from "@zag-js/core"; var { guards: { not } } = s();"#,
        r#"{ initialState: () => "a", states: { a: { on: { GO: { guard: not("x") } } } }, implementations: { guards: { x: () => true } } }"#,
    )
    .unwrap();
    assert_eq!(
        ir.state("a").unwrap().on[0].transitions[0].guard,
        Some(GuardIr::Not(Box::new(GuardIr::Named("x".to_string()))))
    );
}

#[test]
fn captures_sends_and_timers_in_effects() {
    let (ir, source) = build_module(
        "",
        r#"{
  initialState: () => "idle",
  watch({ track, send, prop }) {
    track([() => prop("open")], () => {
      send({ type: prop("open") ? "OPEN" : "CLOSE", replaces: "open" });
    });
  },
  states: {
    idle: { effects: ["poll"], on: { TICK: { actions: ["tick"] }, OPEN: { target: "open" } } },
    open: { effects: ["waitToClose"], on: { CLOSE: { target: "idle" } } },
  },
  implementations: {
    actions: {
      tick({ send, event }) {
        send(event.next);
        send({ ...event, type: "TICK" });
      },
    },
    effects: {
      poll({ send }) {
        const id = setInterval(() => send({ type: "TICK" }), 100);
        return () => clearInterval(id);
      },
      waitToClose: ({ send, prop }) => {
        const id = setTimeout(() => {
          send({ type: "CLOSE", src: "timer" });
        }, prop("delay"));
        return () => clearTimeout(id);
      },
    },
  },
}"#,
    )
    .unwrap();
    let text = |span: Span| &source[span.start as usize..span.end as usize];

    let poll = ir.implementations.effect("poll").unwrap();
    assert_eq!(poll.cleanup, CleanupIr::Returned);
    assert_eq!(poll.function.timers.len(), 1);
    assert_eq!(poll.function.timers[0].kind, TimerKind::Interval);
    assert_eq!(text(poll.function.timers[0].delay.unwrap()), "100");
    assert_eq!(poll.function.sends[0].types, Some(vec!["TICK".to_string()]));

    let wait = ir.implementations.effect("waitToClose").unwrap();
    assert_eq!(wait.function.timers[0].kind, TimerKind::Timeout);
    assert_eq!(
        text(wait.function.timers[0].delay.unwrap()),
        "prop(\"delay\")"
    );
    assert_eq!(wait.function.sends.len(), 1);
    let send = &wait.function.sends[0];
    assert_eq!(send.types, Some(vec!["CLOSE".to_string()]));
    assert_eq!(text(send.event), r#"{ type: "CLOSE", src: "timer" }"#);
    assert_eq!(send.replaces, None);

    let tick = ir.implementations.action("tick").unwrap();
    assert!(tick.function.timers.is_empty());
    assert_eq!(
        tick.function
            .sends
            .iter()
            .map(|send| send.types.clone())
            .collect::<Vec<_>>(),
        [None, None]
    );

    let track = &ir.watch.as_ref().unwrap().tracks[0];
    let send = &track.callback.sends[0];
    assert_eq!(
        send.types,
        Some(vec!["OPEN".to_string(), "CLOSE".to_string()])
    );
    assert_eq!(text(send.replaces.unwrap()), "\"open\"");

    assert!(ir.handles_event("TICK"));
    assert!(ir.handles_event("CLOSE"));
    assert!(!ir.handles_event("MISSING"));
}

#[test]
fn tooltip_delays_are_timer_effects_that_send_to_self() {
    let loaded = MachineLoader::new()
        .load(&package_root(), "@zag-js/tooltip")
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    for (effect, event) in [
        ("waitForOpenDelay", "OPEN_DELAY"),
        ("waitForCloseDelay", "CLOSE_DELAY"),
    ] {
        let effect = ir.implementations.effect(effect).unwrap();
        assert_eq!(effect.cleanup, CleanupIr::Returned);
        assert_eq!(effect.function.timers.len(), 1);
        assert_eq!(effect.function.timers[0].kind, TimerKind::Timeout);
        assert_eq!(
            effect.function.sends[0].types,
            Some(vec![event.to_string()])
        );
        assert!(ir.handles_event(event));
    }
}

#[test]
fn reports_after_and_every_timers() {
    assert_eq!(
        messages(
            r#"{
  initialState: () => "a",
  after: { 100: "a" },
  states: { a: { every: { 1000: ["tick"] } } },
}"#
        ),
        [
            "unsupported construct: \"after\" timers, which @zag-js/core 2.0.0-next.3 does not run; use an effect with a cleanup",
            "unsupported construct: \"every\" timers, which @zag-js/core 2.0.0-next.3 does not run; use an effect with a cleanup",
        ]
    );
}
