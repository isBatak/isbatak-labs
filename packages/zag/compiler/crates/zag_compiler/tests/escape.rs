use std::path::{Path, PathBuf};

use zag_compiler::{
    DiagnosticCode, HookStrategy, MachineLoader, MemoMode, PanicThreshold, Severity,
    TransformOptions, transform_with_options,
};

fn app_path() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
        .join("App.tsx")
}

fn component(binding: &str, body: &str) -> String {
    format!(
        r#"import * as tabs from "@zag-js/tabs";
import {{ normalizeProps, useMachine }} from "@zag-js/react";
import {{ createContext, useEffect, useMemo, useId }} from "react";
import {{ useFoo, Child }} from "./elsewhere";

const TabsContext = createContext(null);

export function Tabs({{ key }}: {{ key: string }}) {{
  const service = useMachine(tabs.machine, {{ id: useId(), defaultValue: "a" }});
  {binding} = tabs.connect(service, normalizeProps);
{body}
}}
"#
    )
}

struct Escape {
    message: String,
    text: String,
}

fn escapes(source: &str) -> Vec<Escape> {
    let mut all = Vec::new();
    for hook_strategy in [HookStrategy::CallSite, HookStrategy::Shared] {
        for memo in [MemoMode::Manual, MemoMode::Compiler] {
            let output = transform_with_options(
                &MachineLoader::new(),
                source,
                &app_path(),
                &TransformOptions {
                    hook_strategy,
                    memo,
                },
            );
            assert!(output.changed(), "{hook_strategy} {memo:?}");
            let found: Vec<Escape> = output
                .diagnostics
                .iter()
                .map(|diagnostic| {
                    assert_eq!(diagnostic.code, DiagnosticCode::ApiEscape);
                    assert_eq!(diagnostic.severity, Severity::Info);
                    assert!(!PanicThreshold::All.panics_on(diagnostic));
                    Escape {
                        message: diagnostic.message.clone(),
                        text: diagnostic.span.source_text(source).to_string(),
                    }
                })
                .collect();
            if hook_strategy == HookStrategy::CallSite && memo == MemoMode::Manual {
                all = found;
            } else {
                assert_eq!(
                    found.iter().map(|e| &e.message).collect::<Vec<_>>(),
                    all.iter().map(|e| &e.message).collect::<Vec<_>>(),
                    "{hook_strategy} {memo:?}"
                );
            }
        }
    }
    all
}

fn assert_escape(binding: &str, body: &str, text: &str, reason: &str) {
    let found = escapes(&component(binding, body));
    assert_eq!(found.len(), 1, "{body}");
    assert_eq!(found[0].text, text, "{body}");
    assert_eq!(
        found[0].message,
        format!(
            "@zag-js/tabs: {reason}, so it escapes and its prop getters stay behind the generated hook"
        ),
        "{body}"
    );
}

#[test]
fn keeps_api_local_when_only_jsx_and_handlers_use_it() {
    let body = r#"  useEffect(() => {
    if (api.value === "b") api.focus();
  }, [api.value]);
  const label = (api as typeof api).value;
  const focused = api!.focusedValue;
  const triggers = useMemo(() => api.value.toUpperCase(), [api.value]);
  return (
    <div {...api.getRootProps()} data-label={label + focused + triggers}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "a" })} onClick={() => api.setValue("a")}>
          {api.value}
        </button>
        <Child value={api.value} onSelect={api.setValue} />
      </div>
      <div {...api?.getContentProps({ value: "a" })} />
    </div>
  );"#;
    assert!(escapes(&component("const api", body)).is_empty());
}

#[test]
fn reports_api_passed_to_children_context_and_hooks() {
    let cases = [
        (
            "  return <Child api={api} />;",
            "api",
            "api is passed to <Child> as api",
        ),
        (
            "  return <TabsContext.Provider value={api}><div /></TabsContext.Provider>;",
            "api",
            "api is provided through context <TabsContext.Provider>",
        ),
        (
            "  return <TabsContext value={api}><div /></TabsContext>;",
            "api",
            "api is provided through context <TabsContext>",
        ),
        (
            "  return <div {...api} />;",
            "api",
            "api is spread into <div>",
        ),
        (
            "  return <div>{api}</div>;",
            "api",
            "api is rendered as a JSX child",
        ),
        (
            "  useFoo(api);\n  return <div {...api.getRootProps()} />;",
            "api",
            "api is passed to useFoo()",
        ),
        (
            "  const value = useMemo(() => api.value, [api]);\n  return <div>{value}</div>;",
            "api",
            "api is listed in an array passed to useMemo()",
        ),
        ("  return api;", "api", "api is returned from Tabs"),
        (
            "  const read = () => api;\n  return <div {...read().getRootProps()} />;",
            "api",
            "api is returned from read",
        ),
        (
            "  const alias = api;\n  return <div {...alias.getRootProps()} />;",
            "api",
            "api is aliased as alias",
        ),
        (
            "  const { getRootProps } = api;\n  return <div {...getRootProps()} />;",
            "api",
            "api is destructured",
        ),
        (
            "  return <div {...api[key]} />;",
            "api",
            "api is read with a computed key",
        ),
        (
            "  api.value = \"b\";\n  return <div />;",
            "api",
            "api is mutated",
        ),
        (
            "  const bag = { api };\n  return <div>{String(bag)}</div>;",
            "api",
            "api is stored in an object under api",
        ),
        (
            "  const list = [api];\n  return <div>{list.length}</div>;",
            "api",
            "api is stored in an array",
        ),
    ];
    for (body, text, reason) in cases {
        assert_escape("const api", body, text, reason);
    }
}

#[test]
fn reports_connect_results_that_are_not_a_const_binding() {
    assert_escape(
        "const { getRootProps }",
        "  return <div {...getRootProps()} />;",
        "{ getRootProps }",
        "the connect result is destructured",
    );
    assert_escape(
        "let api",
        "  return <div {...api.getRootProps()} />;",
        "api",
        "the connect result is bound with let or var",
    );
}

#[test]
fn reports_every_escaping_reference() {
    let body = "  useFoo(api);\n  return <Child api={api} />;";
    let found = escapes(&component("const api", body));
    assert_eq!(
        found.iter().map(|e| e.message.as_str()).collect::<Vec<_>>(),
        [
            "@zag-js/tabs: api is passed to useFoo(), so it escapes and its prop getters stay behind the generated hook",
            "@zag-js/tabs: api is passed to <Child> as api, so it escapes and its prop getters stay behind the generated hook",
        ]
    );
}

#[test]
fn reports_no_escape_for_call_sites_that_stay_on_the_runtime() {
    let source = component("const api", "  return api;").replace(
        "export function Tabs({ key }: { key: string }) {\n",
        "export function Tabs({ key }: { key: string }) {\n  \"use no zag\";\n",
    );
    let output = transform_with_options(
        &MachineLoader::new(),
        &source,
        &app_path(),
        &TransformOptions::default(),
    );
    assert!(!output.changed());
    assert_eq!(
        output
            .diagnostics
            .iter()
            .map(|diagnostic| diagnostic.code)
            .collect::<Vec<_>>(),
        [DiagnosticCode::OptedOut]
    );
}
