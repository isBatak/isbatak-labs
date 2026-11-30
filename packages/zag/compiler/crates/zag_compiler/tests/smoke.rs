use zag_compiler::parse_summary;

#[test]
fn parses_a_react_module() {
    let summary = parse_summary(
        r#"import * as tabs from "@zag-js/tabs";
import { useMachine, normalizeProps } from "@zag-js/react";

export function Tabs() {
  const service = useMachine(tabs.machine, { id: "1" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()} />;
}
"#,
        "tabs.tsx",
    );
    insta::assert_debug_snapshot!(summary);
}

#[test]
fn reports_syntax_errors() {
    let summary = parse_summary("const = ;", "broken.ts");
    assert!(!summary.errors.is_empty());
}
