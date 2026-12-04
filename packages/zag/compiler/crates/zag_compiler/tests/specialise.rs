use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_parser::Parser;
use oxc_semantic::SemanticBuilder;
use oxc_span::SourceType;
use zag_compiler::{
    DEFAULT_SPECIALISE_MIN_SAVING_PERCENT, MachineLoader, Severity, TransformOptions,
    TransformOutput, transform_with_options,
};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
}

fn run(source: &str) -> TransformOutput {
    run_with(source, 0)
}

fn run_with(source: &str, min_saving: u8) -> TransformOutput {
    let options = TransformOptions {
        specialise_min_saving_percent: min_saving,
        ..TransformOptions::default()
    };
    let output = transform_with_options(
        &MachineLoader::new(),
        &options,
        source,
        &package_root().join("App.tsx"),
    );
    for code in std::iter::once(&output.code).chain(output.hooks.iter().map(|hook| &hook.code)) {
        let allocator = Allocator::default();
        let parsed = Parser::new(&allocator, code, SourceType::tsx()).parse();
        assert!(
            parsed.diagnostics.is_empty(),
            "{:?}\n{code}",
            parsed.diagnostics
        );
        let semantic = SemanticBuilder::new()
            .with_check_syntax_error(true)
            .build(&parsed.program);
        assert!(
            semantic.diagnostics.is_empty(),
            "{:?}",
            semantic.diagnostics
        );
    }
    let problems: Vec<String> = output
        .diagnostics
        .iter()
        .filter(|diagnostic| diagnostic.severity != Severity::Info)
        .map(ToString::to_string)
        .collect();
    assert!(problems.is_empty(), "{problems:?}");
    output
}

fn normalize_paths(code: &str) -> String {
    let root = package_root()
        .join("../../..")
        .canonicalize()
        .unwrap()
        .to_string_lossy()
        .replace('\\', "/");
    let store = format!("{root}/node_modules/.pnpm/");
    let mut out = String::new();
    let mut rest = code;
    while let Some(index) = rest.find(&store) {
        out.push_str(&rest[..index]);
        let after = &rest[index + store.len()..];
        let skip = after
            .find("/node_modules/")
            .map_or(0, |end| end + "/node_modules/".len());
        out.push_str("<node_modules>/");
        rest = &after[skip..];
    }
    out.push_str(rest);
    out.replace(&root, "<root>")
}

fn tabs_component(name: &str, props: &str) -> String {
    format!(
        r#"export function {name}({{ id, rest }}) {{
  const service = useMachine(tabs.machine, {{ {props} }});
  const api = tabs.connect(service, normalizeProps);
  return (
    <div {{...api.getRootProps()}}>
      <div {{...api.getListProps()}}>
        <button {{...api.getTriggerProps({{ value: "a" }})}}>A</button>
      </div>
    </div>
  );
}}
"#
    )
}

fn tabs_app(components: &[(&str, &str)]) -> String {
    let mut source = r#"import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

"#
    .to_string();
    for (name, props) in components {
        source.push_str(&tabs_component(name, props));
    }
    source
}

fn tabs_hook(props: &str) -> (String, String) {
    let output = run(&tabs_app(&[("Tabs", props)]));
    assert_eq!(output.hooks.len(), 1, "{}", output.code);
    (output.hooks[0].id.clone(), output.hooks[0].code.clone())
}

#[test]
fn specialises_tabs_on_literal_orientation_and_activation_mode() {
    let output = run(&tabs_app(&[(
        "Tabs",
        r#"id, orientation: "vertical", activationMode: "manual", loopFocus: false"#,
    )]));
    let [hook] = output.hooks.as_slice() else {
        panic!("{:?}", output.hooks);
    };
    let (plain_id, plain) = tabs_hook("id");
    assert_ne!(hook.id, plain_id);
    for name in [
        "selectOnFocusGuard",
        "selectFocusedTab",
        "isHorizontal",
        "isVertical",
    ] {
        assert!(plain.contains(name), "{name}");
        assert!(!hook.code.contains(name), "{name}\n{}", hook.code);
    }
    assert!(
        hook.code.contains("loopFocus: propsRef.current.loopFocus"),
        "{}",
        hook.code
    );
    assert_eq!(
        hook.id,
        tabs_hook(r#"id, orientation: "vertical", activationMode: "manual""#).0
    );
    assert!(
        output.code.contains(r#""data-orientation": "vertical""#),
        "{}",
        output.code
    );
    insta::assert_snapshot!(normalize_paths(&hook.code));
}

#[test]
fn keys_the_module_only_on_props_that_fold() {
    let (plain_id, plain) = tabs_hook("id");
    for props in [
        r#"id: "a""#,
        r#"id: "b", defaultValue: "a""#,
        r#"id, dir: "rtl", defaultValue: null"#,
    ] {
        let (id, code) = tabs_hook(props);
        assert_eq!(id, plain_id, "{props}");
        assert_eq!(code, plain, "{props}");
    }
}

#[test]
fn shares_a_module_per_spec_across_call_sites() {
    let output = run(&tabs_app(&[
        ("Vertical", r#"id: "one", orientation: "vertical""#),
        (
            "AlsoVertical",
            r#"id: "two", orientation: "vertical", dir: "rtl""#,
        ),
        ("Horizontal", r#"id: "three", orientation: "horizontal""#),
        ("Plain", "id"),
    ]));
    let ids: Vec<&str> = output.hooks.iter().map(|hook| hook.id.as_str()).collect();
    assert_eq!(ids.len(), 3, "{ids:?}");
    assert!(
        output.code.contains("import { useTabsMachine, "),
        "{}",
        output.code
    );
    assert!(output.code.contains("useTabsMachine2"), "{}", output.code);
    assert!(output.code.contains("useTabsMachine3"), "{}", output.code);
    let calls = output.code.matches("useTabsMachine(").count();
    assert_eq!(calls, 2, "{}", output.code);
}

#[test]
fn ignores_literals_that_a_spread_or_the_machine_can_override() {
    let (plain_id, _) = tabs_hook("id");
    let (before_spread, _) = tabs_hook(r#"id, orientation: "vertical", ...rest"#);
    assert_eq!(before_spread, plain_id);
    let (after_spread, _) = tabs_hook(r#"id, ...rest, orientation: "vertical""#);
    assert_ne!(after_spread, plain_id);
    let (computed, _) = tabs_hook(r#"id, orientation: "vertical", [rest]: 1"#);
    assert_eq!(computed, plain_id);
    let (redefined, _) = tabs_hook(r#"id, orientation: "vertical", orientation: rest"#);
    assert_eq!(redefined, plain_id);

    let tooltip = |props: &str| {
        let output = run(&format!(
            r#"import * as tooltip from "@zag-js/tooltip";
import {{ normalizeProps, useMachine }} from "@zag-js/react";

export function Tooltip({{ id }}) {{
  const service = useMachine(tooltip.machine, {{ {props} }});
  const api = tooltip.connect(service, normalizeProps);
  return <button {{...api.getTriggerProps()}}>Hover</button>;
}}
"#
        ));
        output.hooks[0].id.clone()
    };
    assert_eq!(tooltip(r#"id, closeOnClick: false"#), tooltip("id"));
    assert_ne!(tooltip(r#"id, interactive: true"#), tooltip("id"));
}

fn machine_hooks(package: &str, props: &str, body: &str) -> Vec<(String, String)> {
    let output = run(&format!(
        r#"import * as machine from "@zag-js/{package}";
import {{ normalizeProps, useMachine }} from "@zag-js/react";

export function Widget({{ id, track }}) {{
  const service = useMachine(machine.machine, {{ {props} }});
  const api = machine.connect(service, normalizeProps);
  {body}
  return <div {{...api.getRootProps()}} />;
}}
"#
    ));
    output
        .hooks
        .iter()
        .map(|hook| (hook.id.clone(), hook.code.clone()))
        .collect()
}

fn only_hook(package: &str, props: &str, body: &str) -> String {
    let hooks = machine_hooks(package, props, body);
    let [(_, code)] = hooks.as_slice() else {
        panic!("{hooks:?}");
    };
    code.clone()
}

const ROVING_FOCUS_EVENTS: [&str; 4] = [
    r#"case "TOGGLE.FOCUS_NEXT""#,
    r#"case "TOGGLE.FOCUS_PREV""#,
    r#"case "TOGGLE.FOCUS_FIRST""#,
    r#"case "TOGGLE.FOCUS_LAST""#,
];

#[test]
fn drops_events_that_literal_props_leave_unsent() {
    let plain = only_hook("toggle-group", "id", "");
    let code = only_hook("toggle-group", "id, rovingFocus: false", "");
    for case in ROVING_FOCUS_EVENTS {
        assert!(plain.contains(case), "{case}");
        assert!(!code.contains(case), "{case}\n{code}");
    }
    for action in ["focusNextToggle", "focusPrevToggle", "focusLastToggle"] {
        assert!(plain.contains(action), "{action}");
        assert!(!code.contains(action), "{action}\n{code}");
    }
    for kept in [
        r#"case "TOGGLE.CLICK""#,
        r#"case "ROOT.FOCUS""#,
        "focusFirstToggle",
    ] {
        assert!(code.contains(kept), "{kept}\n{code}");
    }
    insta::assert_snapshot!(normalize_paths(&code));
}

#[test]
fn drops_only_events_that_no_sender_reaches() {
    let plain = only_hook("tooltip", "id", "");
    let code = only_hook("tooltip", "id, interactive: false", "");
    assert!(plain.contains(r#"case "SAFE_AREA.EXIT""#));
    assert!(!code.contains(r#"case "SAFE_AREA.EXIT""#), "{code}");
    let disabled = only_hook("tooltip", "id, disabled: true", "");
    for case in [r#"case "POINTER_MOVE""#, r#"case "POINTER_LEAVE""#] {
        assert!(plain.contains(case), "{case}");
        assert!(!disabled.contains(case), "{case}\n{disabled}");
    }
    for case in [r#"case "CLOSE""#, r#"case "OPEN""#] {
        assert!(disabled.contains(case), "{case}\n{disabled}");
    }
}

#[test]
fn keeps_every_event_when_the_service_escapes() {
    let hooks = machine_hooks("toggle-group", "id, rovingFocus: false", "track(service);");
    let [(_, code)] = hooks.as_slice() else {
        panic!("{hooks:?}");
    };
    assert!(code.contains("machineService"), "{code}");
    for case in ROVING_FOCUS_EVENTS {
        assert!(code.contains(case), "{case}\n{code}");
    }
}

#[test]
fn keeps_every_event_when_send_leaves_the_hook() {
    let plain = only_hook("menu", "id", "");
    let code = only_hook("menu", "id, typeahead: false", "");
    let cases = |code: &str| code.matches("case \"").count();
    assert!(code.contains("machineServiceBase"), "{code}");
    assert_ne!(code, plain);
    assert_eq!(cases(&code), cases(&plain));
}

#[test]
fn specialises_only_when_the_folded_module_is_meaningfully_smaller() {
    let ids = |props: &str, min_saving: u8| -> Vec<String> {
        run_with(&tabs_app(&[("Tabs", props)]), min_saving)
            .hooks
            .iter()
            .map(|hook| hook.id.clone())
            .collect()
    };
    let plain = ids("id", DEFAULT_SPECIALISE_MIN_SAVING_PERCENT);
    let small = r#"id, orientation: "vertical""#;
    assert_eq!(ids(small, DEFAULT_SPECIALISE_MIN_SAVING_PERCENT), plain);
    assert_ne!(ids(small, 0), plain);
    let large = r#"id, orientation: "vertical", activationMode: "manual""#;
    assert_ne!(ids(large, DEFAULT_SPECIALISE_MIN_SAVING_PERCENT), plain);
    assert_eq!(ids(large, 100), plain);

    let app = tabs_app(&[("Small", small), ("Plain", "id")]);
    let output = run_with(&app, DEFAULT_SPECIALISE_MIN_SAVING_PERCENT);
    assert_eq!(output.hooks.len(), 1, "{}", output.code);
    assert!(!output.code.contains("useTabsMachine2"), "{}", output.code);
}
