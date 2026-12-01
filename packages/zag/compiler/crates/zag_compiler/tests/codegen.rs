use std::path::{Path, PathBuf};

use zag_compiler::{MachineLoader, build_machine_ir, generate_hook};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn generate(specifier: &str) -> String {
    let loaded = MachineLoader::new()
        .load(&package_root(), specifier)
        .unwrap();
    let ir = build_machine_ir(&loaded).unwrap();
    let hook = generate_hook(&loaded, &ir).unwrap();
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
        assert!(
            hook.code
                .contains(&format!("export function {}(", hook.name))
        );
    }
}
