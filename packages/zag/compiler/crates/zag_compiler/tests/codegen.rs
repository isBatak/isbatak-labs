use std::path::{Path, PathBuf};

use zag_compiler::{
    HookOptions, MachineLoader, MemoMode, build_machine_ir, generate_hook, generate_hook_with,
};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn generate(specifier: &str) -> String {
    generate_memo(specifier, MemoMode::Manual)
}

fn generate_memo(specifier: &str, memo: MemoMode) -> String {
    let loaded = MachineLoader::new()
        .load(&package_root(), specifier)
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    let options = HookOptions {
        memo,
        ..HookOptions::default()
    };
    let hook = generate_hook_with(&loaded, &ir, options).unwrap();
    let dist = loaded
        .machine_module
        .path
        .parent()
        .unwrap()
        .to_string_lossy()
        .replace('\\', "/");
    hook.code.replace(&dist, &format!("<{specifier}>/dist"))
}

#[test]
fn generates_tabs_hook() {
    insta::assert_snapshot!(generate("@zag-js/tabs"));
}

#[test]
fn parses_memo_modes() {
    assert_eq!(MemoMode::default(), MemoMode::Manual);
    assert_eq!("manual".parse(), Ok(MemoMode::Manual));
    assert_eq!("compiler".parse(), Ok(MemoMode::Compiler));
    let error = "auto".parse::<MemoMode>().unwrap_err();
    assert_eq!(
        error.to_string(),
        "invalid memo \"auto\", expected \"manual\" or \"compiler\""
    );
}

#[test]
fn generates_tabs_hook_for_react_compiler() {
    insta::assert_snapshot!(generate_memo("@zag-js/tabs", MemoMode::Compiler));
}

const MACHINES: &[&str] = &[
    "@zag-js/tabs",
    "@zag-js/popover",
    "@zag-js/tooltip",
    "@zag-js/accordion",
    "@zag-js/checkbox",
    "@zag-js/switch",
    "@zag-js/toggle-group",
    "@zag-js/dialog",
    "@zag-js/select",
    "@zag-js/menu",
    "@zag-js/combobox",
    "@zag-js/collapsible",
    "@zag-js/presence",
];

#[test]
fn leaves_memoisation_to_react_compiler_for_every_machine() {
    for specifier in MACHINES {
        let manual = generate_memo(specifier, MemoMode::Manual);
        assert!(manual.contains("useMemo(() => createScope("), "{specifier}");
        assert!(manual.contains("const [[send"), "{specifier}");

        let compiler = generate_memo(specifier, MemoMode::Compiler);
        for identity_only in ["useMemo", "useCallback", "const [["] {
            assert!(
                !compiler.contains(identity_only),
                "{specifier} keeps {identity_only}"
            );
        }
        assert!(
            compiler.contains("const scope = createScope({"),
            "{specifier}"
        );
        assert!(
            compiler.contains("const [replaces] = useState(() => new Map());"),
            "{specifier}"
        );
        assert!(
            compiler.contains("useLayoutEffect(startMachine, []);"),
            "{specifier}"
        );
        assert_eq!(
            manual.matches("useEffect(").count(),
            compiler.matches("useEffect(").count(),
            "{specifier}"
        );
        assert_eq!(
            manual.matches("useLayoutEffect(").count(),
            compiler.matches("useLayoutEffect(").count(),
            "{specifier}"
        );
    }
}

const RENDER_LOCAL_MACHINE: &str = r#"{
  context({ prop, bindable }) {
    const step = prop("step") ?? 1;
    return {
      count: bindable(() => ({
        defaultValue: 0,
        onChange(value) {
          prop("onCount")?.(value * step);
        },
      })),
    };
  },
  on: { STEP: { actions: ["step"] } },
  initialState() {
    return "idle";
  },
  states: { idle: {} },
  implementations: {
    actions: {
      step({ context }) {
        context.set("count", (prev) => prev + 1);
      },
    },
  },
}"#;

const RENDER_LOCAL_CONNECT: &str = r#"function connect(service, normalize) {
  const { send, context } = service;
  return {
    count: context.get("count"),
    getRootProps() {
      return normalize.element({
        onClick() {
          send({ type: "STEP" });
        },
      });
    },
  };
}"#;

#[test]
fn keeps_send_stable_through_a_ref_when_machine_functions_read_render_locals() {
    let options = |memo| HookOptions {
        expose_service: false,
        memo,
    };
    let manual = generate_machine_with_connect_options(
        RENDER_LOCAL_MACHINE,
        RENDER_LOCAL_CONNECT,
        options(MemoMode::Manual),
    )
    .unwrap();
    assert!(manual.contains("const send = useCallback((event) => {"));
    assert!(manual.contains("transitionRef.current?.(event);"));

    let compiler = generate_machine_with_connect_options(
        RENDER_LOCAL_MACHINE,
        RENDER_LOCAL_CONNECT,
        options(MemoMode::Compiler),
    )
    .unwrap();
    assert!(!compiler.contains("useCallback"));
    assert!(!compiler.contains("useMemo"));
    assert!(compiler.contains("const send = (event) => {"));
    assert!(compiler.contains("transitionRef.current?.(event);"));
    assert!(compiler.contains("transitionRef.current = transition;"));
    insta::assert_snapshot!(compiler);
}

fn generate_source(prelude: &str, config: &str) -> Result<String, Vec<String>> {
    let head = format!("{prelude}\nvar machine = createMachine(");
    let source = format!("{head}{config});");
    let start = head.len() as u32;
    let span = oxc_span::Span::new(start, start + config.len() as u32);
    let ir = zag_compiler::build_machine_ir_from_source(&source, span).map_err(|errors| {
        errors
            .iter()
            .map(|error| error.message.clone())
            .collect::<Vec<_>>()
    })?;
    zag_compiler::generate_hook_from_source(
        &source,
        Path::new("/pkg/dist/m.mjs"),
        &ir,
        "useTestMachine",
        None,
        zag_compiler::MemoMode::Manual,
    )
    .map(|hook| hook.code)
    .map_err(|errors| errors.iter().map(|error| error.message.clone()).collect())
}

const SETUP: &str = r#"import { setup } from "@zag-js/core";
import { raf } from "@zag-js/dom-query";
import * as dom from "./m.dom.mjs";
var { guards, choose, createMachine } = setup();
var { and, or, not } = guards;
var DELAY = 100;
var getDelay = (value) => value ?? DELAY;"#;

#[test]
fn generates_lifecycle_guards_and_root_targets() {
    let code = generate_source(
        SETUP,
        r#"{
  initialState({ prop }) {
    return prop("open") ? "open" : "closed";
  },
  context({ prop, bindable }) {
    return {
      count: bindable(() => ({
        defaultValue: 0,
        isEqual: (a, b) => a === b,
        hash: (value) => String(value),
      })),
    };
  },
  computed: {
    double: ({ context }) => context.get("count") * 2,
    label: ({ computed, event }) => `${computed("double")}:${event.type}`,
  },
  on: {
    RESET: { target: "closed", actions: ["reset"] },
    REFRESH: { reenter: true, actions: ["log"] },
  },
  entry: choose([{ guard: "isOpen", actions: ["log"] }, { actions: ["reset"] }]),
  exit: ["log"],
  states: {
    closed: {
      tags: ["idle"],
      exit: ["log"],
      on: {
        OPEN: [
          { guard: and("isEnabled", not("isOpen")), target: "open", actions: ["increment"] },
          { guard: or(({ prop }) => prop("force"), "isOpen"), actions: ["log"] },
        ],
      },
    },
    open: {
      tags: ["idle", "visible"],
      entry: ["log"],
      on: {
        CLOSE: { target: "closed", actions: ["reset"] },
        TOGGLE: { target: "open", reenter: true, actions: ["increment"] },
      },
    },
  },
  implementations: {
    guards: {
      isEnabled: ({ prop }) => !prop("disabled"),
      isOpen: ({ state }) => state.matches("open"),
    },
    actions: {
      increment({ context, refs, flush, send }) {
        flush(() => context.set("count", (count) => count + 1));
        const last = refs.set("last", context.get("count"));
        raf(() => send({ type: "REFRESH", delay: getDelay(last) }));
      },
      reset({ context, scope, event }) {
        context.set("count", 0);
        dom.getRootEl(scope)?.focus({ previous: event.previous()?.type, tagged: event.current().type });
      },
      log({ computed, state }) {
        console.log(computed("label"), state.hasTag("visible"), state.get());
      },
    },
  },
}"#,
    )
    .unwrap()
    .replace("/pkg/dist", "<pkg>/dist");
    insta::assert_snapshot!(code);
}

#[test]
fn reports_unsupported_uses_of_machine_params() {
    let messages = generate_source(
        SETUP,
        r#"{
  initialState() {
    return "idle";
  },
  context({ bindable }) {
    return { value: bindable(() => ({ defaultValue: 0 })) };
  },
  states: { idle: { on: { GO: { actions: ["a", "b", "c", "d"] } } } },
  implementations: {
    actions: {
      a({ context }) {
        dom.read(context);
      },
      b({ context, prop }) {
        context.set("missing", 1);
        prop("x", "y");
      },
      c({ refs, state, guard }) {
        refs.get(key);
        state.matches("nowhere");
        guard("other");
      },
      d() {
        createMachine({});
      },
    },
  },
}"#,
    )
    .unwrap_err();
    insta::assert_debug_snapshot!(messages);
}

#[test]
fn generates_popover_and_tooltip_hooks() {
    for specifier in ["@zag-js/popover", "@zag-js/tooltip"] {
        let loaded = MachineLoader::new()
            .load(&package_root(), specifier)
            .unwrap();
        let ir = build_machine_ir(&loaded).unwrap();
        let hook = generate_hook(&loaded, &ir).unwrap();
        assert!(hook.code.contains(&format!(
            "export function {}(userProps = {{}}, normalize)",
            hook.name
        )));
        assert!(hook.code.contains("getTriggerProps(props = {})"));
        assert!(!hook.code.contains("= service"));
        assert!(hook.code.contains("stopEffects(\"open\");"));
        assert!(hook.code.contains("trackedRef.current"));
        assert!(!hook.code.contains("watchEffect("));
    }
    let popover = generate("@zag-js/popover");
    assert!(popover.contains("startWatchEffect(\"open\", trapFocusEffect());"));
    assert!(popover.contains("isEqual(record.values[index], value)"));
    let tooltip = generate("@zag-js/tooltip");
    assert!(tooltip.contains("startEffect(\"__init__\", trackFocusVisibleEffect());"));
    assert!(
        tooltip.contains("startEffect(\"opening\", waitForOpenDelayEffect(eventRef.current));")
    );
    assert!(!tooltip.contains("startWatchEffect"));
}

const CONNECT_MACHINE: &str = r#"{
  props({ props }) {
    return { orientation: "horizontal", ...props };
  },
  initialState() {
    return "idle";
  },
  context({ prop, bindable }) {
    return {
      value: bindable(() => ({ defaultValue: null, value: prop("value"), onChange: (value) => prop("onValueChange")?.({ value }) })),
    };
  },
  states: {
    idle: { on: { FOCUS: { target: "focused" } } },
    focused: { on: { BLUR: { target: "idle" }, SELECT: { actions: ["select"] } } },
  },
  implementations: {
    actions: {
      select({ context, event }) {
        raf(() => context.set("value", getDelay(event.value)));
      },
    },
  },
}"#;

fn generate_with_connect(connect: &str) -> Result<String, Vec<String>> {
    generate_machine_with_connect(CONNECT_MACHINE, connect)
}

fn generate_machine_with_connect(config: &str, connect: &str) -> Result<String, Vec<String>> {
    generate_machine_with_connect_exposing(config, connect, false)
}

fn generate_machine_with_connect_exposing(
    config: &str,
    connect: &str,
    expose_service: bool,
) -> Result<String, Vec<String>> {
    generate_machine_with_connect_options(
        config,
        connect,
        HookOptions {
            expose_service,
            memo: MemoMode::Manual,
        },
    )
}

fn generate_machine_with_connect_options(
    config: &str,
    connect: &str,
    HookOptions {
        expose_service,
        memo,
    }: HookOptions,
) -> Result<String, Vec<String>> {
    let head = format!("{SETUP}\nvar machine = createMachine(");
    let source = format!("{head}{config});");
    let start = head.len() as u32;
    let span = oxc_span::Span::new(start, start + config.len() as u32);
    let ir = zag_compiler::build_machine_ir_from_source(&source, span).map_err(|errors| {
        errors
            .iter()
            .map(|error| error.message.clone())
            .collect::<Vec<_>>()
    })?;
    let function_start = connect.find("function connect").unwrap();
    let function_end = connect.rfind("\n}").unwrap() + 2;
    zag_compiler::generate_hook_from_source(
        &source,
        Path::new("/pkg/dist/m.mjs"),
        &ir,
        "useTestMachine",
        Some(zag_compiler::ConnectInput {
            source: connect,
            path: Path::new("/pkg/dist/m.connect.mjs"),
            span: oxc_span::Span::new(function_start as u32, function_end as u32),
            expose_service,
        }),
        memo,
    )
    .map(|hook| hook.code.replace("/pkg/dist", "<pkg>/dist"))
    .map_err(|errors| errors.iter().map(|error| error.message.clone()).collect())
}

#[test]
fn inlines_connect_into_the_hook() {
    let code = generate_with_connect(
        r#"import { dataAttr } from "@zag-js/dom-query";
import { raf } from "@zag-js/dom-query";
import * as dom from "./m.dom.mjs";
var label = (value) => `tab ${value}`;
function connect(service, normalize) {
  const { state, send, context, prop, scope, event: _event } = service;
  const focused = state.matches("focused");
  const vertical = prop("orientation") === "vertical";
  return {
    value: context.get("value"),
    focused,
    select(value) {
      send({ type: "SELECT", value });
    },
    getItemProps(props) {
      return normalize.button({
        id: dom.getItemId(scope, props.value),
        "aria-label": label(props.value),
        "data-focus": dataAttr(focused),
        "data-orientation": vertical ? "vertical" : prop("orientation"),
        onClick() {
          raf(() => send({ type: "SELECT", value: props.value }));
        },
      });
    },
  };
}
export { connect };"#,
    )
    .unwrap();
    insta::assert_snapshot!(code);
}

#[test]
fn reports_unsupported_connects() {
    let messages = generate_with_connect(
        r#"import { raf } from "./other.mjs";
var getDelay = 1;
function connect(service, normalize) {
  const { state, computed, refs, event } = service;
  const getDelay = 2;
  const current = service.state;
  return {
    open: computed("open"),
    last: refs.get("last"),
    type: event.type,
    count: arguments.length,
    self: this,
    raf,
  };
}
export { connect };"#,
    )
    .unwrap_err();
    insta::assert_debug_snapshot!(messages);
}

#[test]
fn generates_effects_and_tracks() {
    let code = generate_source(
        SETUP,
        r#"{
  initialState() {
    return "closed";
  },
  context({ prop, bindable }) {
    return {
      items: bindable(() => ({ defaultValue: [], hash: (items) => items.join(",") })),
      count: bindable(() => ({ defaultValue: 0 })),
    };
  },
  watch({ track, action, context, prop }) {
    track([() => context.hash("items"), () => prop("open")], () => {
      action(["log", "sync"]);
    });
    track([() => context.hash("count")], () => {
      action(["sync"]);
    });
  },
  on: {
    RESET: { target: "closed" },
    REFRESH: { reenter: true },
  },
  effects: ["trackDocument"],
  states: {
    closed: {
      on: { OPEN: { target: "open" } },
    },
    open: {
      effects: ["trackDismiss", "waitForDelay"],
      entry: ["log"],
      exit: ["sync"],
      on: {
        CLOSE: { target: "closed" },
        RESTART: { target: "open", reenter: true },
      },
    },
  },
  implementations: {
    actions: {
      log({ context }) {
        console.log(context.hash("items"));
      },
      sync({ context }) {
        context.set("count", (count) => count + 1);
      },
    },
    effects: {
      trackDocument({ scope, send }) {
        const doc = scope.getDoc();
        const onClick = () => send({ type: "CLOSE" });
        doc.addEventListener("click", onClick);
        return () => doc.removeEventListener("click", onClick);
      },
      trackDismiss({ prop, scope, send, watchEffect }) {
        return watchEffect([() => prop("modal"), () => prop("dir")], () => {
          if (!prop("modal")) return;
          return dom.trap(scope, () => send({ type: "CLOSE" }));
        });
      },
      waitForDelay({ send, event }) {
        const id = setTimeout(() => send({ type: "CLOSE", src: event.type }), getDelay());
        return () => clearTimeout(id);
      },
    },
  },
}"#,
    )
    .unwrap()
    .replace("/pkg/dist", "<pkg>/dist");
    insta::assert_snapshot!(code);
}

#[test]
fn generates_free_form_track_callbacks() {
    let code = generate_source(
        SETUP,
        r#"{
  initialState() {
    return "idle";
  },
  watch({ track, prop, send }) {
    track([() => prop("open")], () => {
      if (prop("open")) return;
      send({ type: "GO" });
    });
    track([() => prop("value")], () => send({ type: "GO", value: prop("value") }));
  },
  states: { idle: { on: { GO: { target: "idle" } } } },
}"#,
    )
    .unwrap()
    .replace("/pkg/dist", "<pkg>/dist");
    insta::assert_snapshot!(code);
}

#[test]
fn generates_presence_hook() {
    insta::assert_snapshot!(generate("@zag-js/presence"));
}

#[test]
fn compiles_action_calls_inside_free_form_track_callbacks() {
    let code = generate_source(
        SETUP,
        r#"{
  initialState() {
    return "idle";
  },
  watch({ track, prop, action }) {
    track([() => prop("open")], () => {
      if (prop("open")) return;
      action(["log", "note"]);
    });
  },
  states: { idle: {} },
  implementations: { actions: { log() {}, note({ event }) {} } },
}"#,
    )
    .unwrap();
    assert!(
        code.contains("if (propsRef.current.open) return;\n\t\t\t\tlog(), note(eventRef.current);")
    );
}

#[test]
fn reports_action_calls_without_literal_names() {
    let messages = generate_source(
        SETUP,
        r#"{
  initialState() {
    return "idle";
  },
  watch({ track, prop, action }) {
    track([() => prop("open")], () => {
      if (prop("open")) return;
      action(prop("names"));
    });
  },
  states: { idle: {} },
  implementations: { actions: { log() {} } },
}"#,
    )
    .unwrap_err();
    assert!(messages.contains(&"unsupported construct: action() without an array literal of action names in generated code".to_string()), "{messages:?}");
}

#[test]
fn generates_caliper_hook_from_typescript_source() {
    let ark_caliper = package_root().join("../../ark/caliper");
    let loaded = MachineLoader::new()
        .load(&ark_caliper, "@isbatak/zag-caliper")
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    let hook = generate_hook(&loaded, &ir).unwrap();
    let src = loaded
        .machine_module
        .path
        .parent()
        .unwrap()
        .to_string_lossy()
        .replace('\\', "/");
    insta::assert_snapshot!(hook.code.replace(&src, "<@isbatak/zag-caliper>/src"));
}

#[test]
fn generates_popover_hook() {
    insta::assert_snapshot!(generate("@zag-js/popover"));
}

#[test]
fn generates_tooltip_hook() {
    insta::assert_snapshot!(generate("@zag-js/tooltip"));
}

#[test]
fn generates_accordion_hook() {
    insta::assert_snapshot!(generate("@zag-js/accordion"));
}

const COMPUTED_MACHINE: &str = r#"{
  context({ bindable }) {
    return { count: bindable(() => ({ defaultValue: 0 })) };
  },
  computed: {
    double: ({ context }) => context.get("count") * 2,
    label: ({ computed, prop }) => `${prop("name")}:${computed("double")}`,
    unused: ({ context }) => context.get("count") + 1,
    lastType: ({ event }) => event.type,
  },
  watch({ track, computed, send }) {
    track([() => computed("double")], () => send({ type: "DOUBLED" }));
  },
  on: { DOUBLED: { actions: ["log"] } },
  initialState() {
    return "idle";
  },
  states: { idle: {} },
  implementations: {
    actions: {
      log({ computed }) {
        console.log(computed("label"), computed("lastType"));
      },
    },
  },
}"#;

#[test]
fn reads_computed_during_render_in_connect_and_track_deps() {
    let code = generate_machine_with_connect(
        COMPUTED_MACHINE,
        r#"function connect(service, normalize) {
  const { computed, send } = service;
  return {
    label: computed("label"),
    getRootProps() {
      return normalize.element({
        "data-double": service.computed("double"),
        onClick() {
          if (computed("label")) send({ type: "DOUBLED" });
        },
      });
    },
  };
}"#,
    )
    .unwrap();
    insta::assert_snapshot!(code);
}

#[test]
fn reports_computed_reading_the_event_during_render() {
    let messages = generate_machine_with_connect(
        COMPUTED_MACHINE,
        r#"function connect(service, normalize) {
  const { computed } = service;
  return { type: computed("lastType") };
}"#,
    )
    .unwrap_err();
    assert_eq!(
        messages,
        ["unsupported construct: computed(\"lastType\") that reads the event during render"]
    );
}

#[test]
fn generates_collapsible_hook() {
    insta::assert_snapshot!(generate("@zag-js/collapsible"));
}

#[test]
fn generates_checkbox_hook() {
    insta::assert_snapshot!(generate("@zag-js/checkbox"));
}

#[test]
fn generates_switch_hook() {
    insta::assert_snapshot!(generate("@zag-js/switch"));
}

#[test]
fn generates_toggle_group_hook() {
    insta::assert_snapshot!(generate("@zag-js/toggle-group"));
}

#[test]
fn generates_dialog_hook() {
    insta::assert_snapshot!(generate("@zag-js/dialog"));
}

#[test]
fn generates_select_hook() {
    insta::assert_snapshot!(generate("@zag-js/select"));
}

const SELECT_SHAPED_MACHINE: &str = r#"{
  context({ prop, bindable, getContext }) {
    const initial = prop("start") ?? 1;
    const doubled = initial * 2;
    return {
      count: bindable(() => ({
        defaultValue: initial,
        onChange(value) {
          const context = getContext();
          context.set("total", context.get("total") + value);
        },
      })),
      total: bindable(() => {
        return { defaultValue: doubled };
      }),
    };
  },
  refs() {
    return { mode: null, last: null };
  },
  on: { STEP: { actions: ["step"] } },
  initialState() {
    return "idle";
  },
  states: { idle: {} },
  effects: ["retry"],
  implementations: {
    actions: {
      step({ context, refs, event }) {
        const key = event.top ? "mode" : "last";
        refs.set(key, refs.get(key) ?? event.type);
        context.set("count", (prev) => prev + 1);
      },
    },
    effects: {
      retry({ refs }) {
        let attempts = 0;
        let seen = 0;
        const tick = () => {
          seen++;
          if (attempts++ < 3) return ++seen;
          for (let index = 0; index < 2; index++) refs.set("last", --attempts);
        };
        return raf(tick);
      },
    },
  },
}"#;

#[test]
fn compiles_context_prelude_get_context_dynamic_refs_and_updates() {
    let code = generate_machine_with_connect(
        SELECT_SHAPED_MACHINE,
        r#"function connect(service, normalize) {
  const { refs, send } = service;
  const mode = refs.get("mode");
  return {
    mode,
    getRootProps() {
      return normalize.element({
        onClick() {
          refs.set("mode", "pointer");
          send({ type: "STEP" });
        },
      });
    },
  };
}"#,
    )
    .unwrap();
    insta::assert_snapshot!(code);
}

#[test]
fn generates_menu_hook() {
    insta::assert_snapshot!(generate("@zag-js/menu"));
}

const MENU_SHAPED_MACHINE: &str = r#"{
  context({ bindable }) {
    return { level: bindable(() => ({ defaultValue: 0 })) };
  },
  refs() {
    return { parent: null };
  },
  computed: {
    nested: ({ refs }) => refs.get("parent") != null,
  },
  initialState() {
    return "idle";
  },
  states: { idle: { tags: ["closed"] }, open: { tags: ["open"] } },
}"#;

#[test]
fn compiles_a_service_facade_and_self_referencing_consts() {
    let code = generate_machine_with_connect(
        MENU_SHAPED_MACHINE,
        r#"function walk(service) {
  return service.context.get("level");
}
function connect(service, normalize) {
  const { send } = service;
  return {
    getRootProps() {
      return normalize.element({
        onKeyDown(event) {
          const keyMap = {
            Enter() {
              send({ type: "ENTER", level: walk(service) });
            },
            Space() {
              keyMap.Enter();
            },
          };
          for (const key of ["Enter"]) keyMap[key]?.();
          keyMap[event.key]?.();
        },
      });
    },
  };
}"#,
    )
    .unwrap();
    insta::assert_snapshot!(code);
}

#[test]
fn exposes_the_service_facade_next_to_the_api() {
    let code = generate_machine_with_connect_exposing(
        MENU_SHAPED_MACHINE,
        r#"function connect(service, normalize) {
  const { send, state } = service;
  if (state.matches("open")) {
    return {
      open: true,
      close() {
        send({ type: "CLOSE" });
      },
    };
  }
  return {
    open: false,
    getRootProps() {
      return normalize.element({
        onClick() {
          const inner = () => {
            return 1;
          };
          send({ type: "OPEN", value: inner() });
        },
      });
    },
  };
}"#,
        true,
    )
    .unwrap();
    insta::assert_snapshot!(code);
}

#[test]
fn reports_bare_returns_in_a_connect_whose_service_escapes() {
    let connect = r#"function connect(service, normalize) {
  const { state } = service;
  if (state.matches("open")) return;
  return { open: false };
}"#;
    let errors =
        generate_machine_with_connect_exposing(MENU_SHAPED_MACHINE, connect, true).unwrap_err();
    assert_eq!(
        errors,
        vec!["unsupported construct: return without a value in a connect whose service escapes"]
    );
    assert!(generate_machine_with_connect_exposing(MENU_SHAPED_MACHINE, connect, false).is_ok());
}

#[test]
fn generates_combobox_hook() {
    insta::assert_snapshot!(generate("@zag-js/combobox"));
}

const COMPOUND_MACHINE: &str = r#"{
  initialState({ prop }) {
    return prop("open") ? "open" : "closed";
  },
  context({ prop, bindable, getEvent }) {
    return {
      query: bindable(() => {
        let query = prop("defaultQuery") || "";
        if (!query.trim()) query = "none";
        return {
          defaultValue: query,
          onChange(value) {
            const event = getEvent();
            prop("onQueryChange")?.({ value, src: event.src, type: event.current().type });
          },
        };
      }),
    };
  },
  on: {
    RESET: { target: "closed", actions: ["clear"] },
    RESTART: { reenter: true },
  },
  states: {
    closed: {
      tags: ["closed"],
      initial: "idle",
      entry: ["enterClosed"],
      exit: ["exitClosed"],
      on: { OPEN: { target: "open.typing" } },
      states: {
        idle: { on: { FOCUS: { target: "focused" } } },
        focused: { entry: ["focusInput"], on: { BLUR: { target: "idle" } } },
      },
    },
    open: {
      tags: ["open"],
      initial: "browsing",
      effects: ["trackLayer"],
      on: { CLOSE: { target: "closed.focused", actions: ["clear"] }, SEARCH: { target: ".typing" } },
      states: {
        browsing: { tags: ["browsing"], on: { TYPE: { target: "typing" } } },
        typing: {
          effects: ["trackInput"],
          on: { STOP: { target: "browsing" }, TYPE: { actions: ["type"] }, REFRESH: { target: "typing", reenter: true } },
        },
      },
    },
  },
  implementations: {
    actions: {
      clear(params) {
        const { context } = params;
        queueMicrotask(() => {
          const { prop } = params;
          context.set("query", prop("defaultQuery") ?? "");
        });
      },
      type({ context, event }) {
        context.set("query", event.value);
      },
      enterClosed() {},
      exitClosed() {},
      focusInput() {},
    },
    effects: {
      trackLayer() {
        return () => {};
      },
      trackInput() {
        return () => {};
      },
    },
  },
}"#;

#[test]
fn compiles_compound_states_bindable_factories_and_params_objects() {
    let code = generate_machine_with_connect(
        COMPOUND_MACHINE,
        r#"function connect(service, normalize) {
  const { state, send } = service;
  const open = state.matches("open");
  const typing = state.matches("open.typing", "closed.idle");
  const browsing = state.hasTag("browsing");
  return {
    open,
    typing,
    browsing,
    service,
    getRootProps() {
      return normalize.element({ "data-closed": state.hasTag("closed"), onClick: () => send({ type: "OPEN" }) });
    },
  };
}"#,
    )
    .unwrap();
    insta::assert_snapshot!(code);
}
