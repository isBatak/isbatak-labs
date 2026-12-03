use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_parser::Parser;
use oxc_semantic::SemanticBuilder;
use oxc_span::SourceType;
use zag_compiler::{DiagnosticCode, TransformOutput, transform};

fn app_path() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../App.tsx")
        .canonicalize()
        .unwrap_or_else(|_| Path::new(env!("CARGO_MANIFEST_DIR")).join("../../App.tsx"))
}

fn run(source: &str) -> TransformOutput {
    let output = transform(source, &app_path());
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &output.code, SourceType::tsx()).parse();
    assert!(
        parsed.diagnostics.is_empty(),
        "{:?}\n{}",
        parsed.diagnostics,
        output.code
    );
    let semantic = SemanticBuilder::new()
        .with_check_syntax_error(true)
        .build(&parsed.program);
    assert!(
        semantic.diagnostics.is_empty(),
        "{:?}",
        semantic.diagnostics
    );
    output
}

fn messages(output: &TransformOutput) -> Vec<String> {
    output.diagnostics.iter().map(ToString::to_string).collect()
}

fn tabs_app(body: &str, jsx: &str) -> String {
    format!(
        r#"import * as tabs from "@zag-js/tabs";
import {{ normalizeProps, useMachine }} from "@zag-js/react";

export function Tabs() {{
  const service = useMachine(tabs.machine, {{ id: "t", defaultValue: "a" }});
  const api = tabs.connect(service, normalizeProps);
{body}
  return (
{jsx}
  );
}}
"#
    )
}

#[test]
fn inlines_member_reads_field_calls_nested_uses_and_method_values() {
    let output = run(&tabs_app(
        "  const value = api.value;",
        r#"    <div {...api.getRootProps()} data-state={JSON.stringify(api.getTriggerState({ value: api.value }))}>
      <button onClick={api.focus} onDoubleClick={() => api.setValue("b")} {...api.getTriggerProps({ value })}>A</button>
    </div>"#,
    ));
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    let code = &output.code;
    assert!(!code.contains("api."), "{code}");
    assert!(code.contains("const value = contextValue;"), "{code}");
    assert!(
        code.contains("JSON.stringify(getTriggerState({ value: contextValue }))"),
        "{code}"
    );
    assert!(code.contains("onClick={(() => {\n"), "{code}");
    assert!(
        code.contains("onDoubleClick={() => (() => {\nconst value2 = \"b\";"),
        "{code}"
    );
    assert!(code.contains("const props = { value };"), "{code}");
    assert!(
        code.contains("contextValue,") || code.contains("contextValue }"),
        "{code}"
    );
    assert!(output.hooks[0].code.contains("return { "));
    assert!(!output.hooks[0].code.contains("getRootProps"));
}

#[test]
fn applies_parameter_defaults_when_inlining_a_call() {
    let source = r#"import * as popover from "@zag-js/popover";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Popover({ props }: { props?: object }) {
  const service = useMachine(popover.machine, { id: "p" });
  const api = popover.connect(service, normalizeProps);
  return <div><button {...api.getTriggerProps()} /><button {...api.getTriggerProps(props)} /></div>;
}
"#;
    let output = run(source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    let code = &output.code;
    assert!(!code.contains("api."), "{code}");
    assert!(code.contains("const arg = props;\n"), "{code}");
    assert!(
        code.contains(" = arg === undefined ? {} : arg;\n"),
        "{code}"
    );
    assert_eq!(code.matches(" = {};\n").count(), 1, "{code}");
}

#[test]
fn keeps_members_that_mutate_hook_values_inside_the_hook() {
    let source = r#"import * as select from "@zag-js/select";
import { normalizeProps, useMachine } from "@zag-js/react";

const collection = select.collection({ items: ["a", "b"] });

export function Select() {
  const service = useMachine(select.machine, { id: "s", collection });
  const api = select.connect(service, normalizeProps);
  return <button {...api.getTriggerProps()}>{api.valueAsString}</button>;
}
"#;
    let output = run(source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    let code = &output.code;
    assert!(!code.contains("api."), "{code}");
    assert!(code.contains("{...api$getTriggerProps()}"), "{code}");
    assert!(code.contains("{api$valueAsString}"), "{code}");
    let hook = &output.hooks[0].code;
    assert!(hook.contains("api$getTriggerProps() {"), "{hook}");
    assert!(hook.contains("api$valueAsString: "), "{hook}");
}

#[test]
fn keeps_the_phase_1_hook_when_the_module_shadows_normalize() {
    let source = tabs_app(
        "",
        "    <div {...api.getRootProps()}>{(() => { const normalizeProps = 1; return normalizeProps; })()}</div>",
    );
    let output = run(&source);
    assert_eq!(
        output
            .diagnostics
            .iter()
            .map(|diagnostic| diagnostic.code)
            .collect::<Vec<_>>(),
        [DiagnosticCode::NotInlined]
    );
    assert_eq!(
        messages(&output),
        [
            "info[not-inlined] @zag-js/tabs: the module declares \"normalizeProps\" more than once, so its prop getters stay behind the generated hook (142..198)"
        ]
    );
    assert!(output.code.contains("const api = service;"));
    assert!(output.code.contains("{...api.getRootProps()}"));
    assert_eq!(output.hooks.len(), 1);
    assert!(output.hooks[0].code.contains("getRootProps() {"));
}

#[test]
fn keeps_the_phase_1_hook_for_members_the_connect_result_does_not_have() {
    let output = run(&tabs_app(
        "",
        "    <div {...api.getRootProps()} data-x={api.missing} />",
    ));
    assert_eq!(
        messages(&output),
        [
            "info[not-inlined] @zag-js/tabs: api.missing is not a member of the connect result, so its prop getters stay behind the generated hook (142..198)"
        ]
    );
    assert!(output.code.contains("const api = service;"));
}

#[test]
fn shares_one_inline_hook_between_call_sites_with_fresh_locals() {
    let source = r#"import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Both() {
  const service = useMachine(tabs.machine, { id: "a" });
  const api = tabs.connect(service, normalizeProps);
  const otherService = useMachine(tabs.machine, { id: "b" });
  const other = tabs.connect(otherService, normalizeProps);
  return <div {...api.getRootProps()}><div {...other.getRootProps()} /></div>;
}
"#;
    let output = run(source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert_eq!(output.hooks.len(), 1);
    let code = &output.code;
    assert!(
        code.contains("const { scope, props2, focused } = service;"),
        "{code}"
    );
    assert!(
        code.contains(
            "const { scope: scope2, props2: props22, focused: focused2 } = otherService;"
        ),
        "{code}"
    );
    assert_eq!(
        code.matches("import { useTabsMachine, parts, dataAttr }")
            .count(),
        1
    );
}
