use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_parser::Parser;
use oxc_span::SourceType;
use zag_compiler::{DiagnosticCode, HOOK_MODULE_PREFIX, TransformOutput, transform};

fn app_path() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
        .join("App.tsx")
}

fn run(source: &str) -> TransformOutput {
    transform(source, &app_path())
}

fn normalize_paths(code: &str) -> String {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../../../..")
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

fn assert_parses(code: &str) {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::tsx()).parse();
    assert!(
        parsed.diagnostics.is_empty(),
        "{:?}\n{code}",
        parsed.diagnostics
    );
}

fn messages(output: &TransformOutput) -> Vec<String> {
    output.diagnostics.iter().map(ToString::to_string).collect()
}

fn hook_names(output: &TransformOutput) -> Vec<String> {
    let mut names: Vec<String> = output.hooks.iter().map(|hook| hook.name.clone()).collect();
    names.sort();
    names
}

const PAIRED_TABS: &str = r#"import { Tabs } from "@ark-ui/react/tabs";

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
        <Tabs.Trigger value="b" disabled>B</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">A content</Tabs.Content>
    </Tabs.Root>
  );
}
"#;

#[test]
fn pairs_ark_tabs_root_with_its_parts_in_one_tree() {
    let output = run(PAIRED_TABS);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(output.changed());
    assert_parses(&output.code);
    assert_eq!(hook_names(&output), ["TabList", "TabTrigger", "TabsRoot"]);
    for hook in &output.hooks {
        assert!(hook.id.starts_with(HOOK_MODULE_PREFIX));
        assert_parses(&hook.code);
        assert!(hook.code.contains("\"use no memo\""));
    }
    let root = output
        .hooks
        .iter()
        .find(|hook| hook.name == "TabsRoot")
        .unwrap();
    assert!(root.code.contains("zag$render"));
    let trigger = output
        .hooks
        .iter()
        .find(|hook| hook.name == "TabTrigger")
        .unwrap();
    assert!(trigger.code.contains("zag$api"));
    assert!(!trigger.code.contains("useTabsContext()"));
    assert!(output.code.contains("<Tabs.Content value=\"a\">"));
    insta::assert_snapshot!(output.code);
    insta::assert_snapshot!("paired_tabs_root_module", normalize_paths(&root.code));
    insta::assert_snapshot!("paired_tabs_trigger_module", normalize_paths(&trigger.code));
}

#[test]
fn keeps_parts_in_other_components_on_context() {
    let output = run(r#"import { Tabs } from "@ark-ui/react/tabs";

function Triggers() {
  return (
    <Tabs.List>
      <Tabs.Trigger value="a">A</Tabs.Trigger>
    </Tabs.List>
  );
}

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Triggers />
      <Tabs.Indicator />
    </Tabs.Root>
  );
}
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    assert_eq!(hook_names(&output), ["TabIndicator", "TabsRoot"]);
    assert!(output.code.contains("<Tabs.List>"));
    assert!(output.code.contains("<Tabs.Trigger value=\"a\">"));
    insta::assert_snapshot!(output.code);
}

#[test]
fn leaves_a_root_without_paired_parts_alone() {
    let output = run(r#"import { Tabs } from "@ark-ui/react/tabs";

function Trigger() {
  return <Tabs.Trigger value="a">A</Tabs.Trigger>;
}

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      {[1, 2].map((n) => <Tabs.Trigger key={n} value={String(n)}>{n}</Tabs.Trigger>)}
      <Trigger />
    </Tabs.Root>
  );
}
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(!output.changed());
}

#[test]
fn keeps_a_root_on_context_when_a_context_render_prop_reads_it() {
    let output = run(r#"import { Tabs } from "@ark-ui/react/tabs";

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Context>{(tabs) => <p>{tabs.value}</p>}</Tabs.Context>
    </Tabs.Root>
  );
}
"#);
    assert!(!output.changed());
    assert_eq!(output.diagnostics.len(), 1);
    assert_eq!(output.diagnostics[0].code, DiagnosticCode::ContextEscape);
    assert_eq!(
        messages(&output),
        [
            "info[context-escape] @ark-ui/react/tabs: the context of <Tabs.Root> is read by <Tabs.Context>, so it escapes and its parts keep reading context (205..217)"
        ]
    );
}

#[test]
fn keeps_a_root_on_context_when_user_code_reads_the_context_hook() {
    let output = run(
        r#"import { Tabs, useTabsContext } from "@ark-ui/react/tabs";

function Value() {
  const tabs = useTabsContext();
  return <p>{tabs.value}</p>;
}

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
      </Tabs.List>
      <Value />
    </Tabs.Root>
  );
}
"#,
    );
    assert!(!output.changed());
    assert_eq!(output.diagnostics.len(), 1);
    assert_eq!(output.diagnostics[0].code, DiagnosticCode::ContextEscape);
}

#[test]
fn respects_use_no_zag_for_pairing() {
    let module = run(&format!("\"use no zag\";\n{PAIRED_TABS}"));
    assert!(!module.changed());
    assert_eq!(module.diagnostics[0].code, DiagnosticCode::OptedOut);
    let function = run(&PAIRED_TABS.replace(
        "export function App() {\n",
        "export function App() {\n  \"use no zag\";\n",
    ));
    assert!(!function.changed());
    assert_eq!(function.diagnostics[0].code, DiagnosticCode::OptedOut);
}

#[test]
fn pairs_every_shipped_plain_part_against_the_installed_ark() {
    let output = run(r#"import { Checkbox } from "@ark-ui/react/checkbox";
import { Popover } from "@ark-ui/react/popover";
import { Switch } from "@ark-ui/react/switch";
import { ToggleGroup } from "@ark-ui/react/toggle-group";
import { Tooltip } from "@ark-ui/react/tooltip";

export function App({ open }: { open: boolean }) {
  return (
    <>
      <Checkbox.Root>
        <Checkbox.Label>Label</Checkbox.Label>
        <Checkbox.Control>
          <Checkbox.Indicator>x</Checkbox.Indicator>
        </Checkbox.Control>
      </Checkbox.Root>
      <Switch.Root>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        {open && <Switch.Label>On</Switch.Label>}
      </Switch.Root>
      <ToggleGroup.Root>
        {open ? <ToggleGroup.Item value="a">A</ToggleGroup.Item> : null}
      </ToggleGroup.Root>
      <Tooltip.Root>
        <Tooltip.Trigger>Hover</Tooltip.Trigger>
      </Tooltip.Root>
      <Popover.Root>
        <Popover.Anchor>
          <Popover.Indicator />
        </Popover.Anchor>
      </Popover.Root>
    </>
  );
}
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    for hook in &output.hooks {
        assert_parses(&hook.code);
    }
    assert_eq!(
        hook_names(&output),
        [
            "CheckboxControl",
            "CheckboxIndicator",
            "CheckboxLabel",
            "CheckboxRoot",
            "PopoverAnchor",
            "PopoverIndicator",
            "PopoverRoot",
            "SwitchControl",
            "SwitchLabel",
            "SwitchRoot",
            "SwitchThumb",
            "ToggleGroupItem",
            "ToggleGroupRoot",
            "TooltipRoot",
            "TooltipTrigger",
        ]
    );
    insta::assert_snapshot!(output.code);
}

#[test]
fn pairs_ark_kit_caliper_parts_through_their_paired_components() {
    let output = run(
        r#"import { Caliper, CaliperRoot, CaliperCaption } from "@isbatak/ark-caliper/react";

function Outside() {
  return <Caliper.Legend />;
}

export function App() {
  return (
    <>
      <Caliper.Root id="caliper">
        <Caliper.OverlayTrigger />
        <Caliper.Canvas>
          <Caliper.Frame magnify={2}>
            <Caliper.Subject>Subject</Caliper.Subject>
            <Caliper.Callout anchors={[{ x: 4, y: 4 }]} to={{ x: 40, y: 4 }}>
              <Caliper.CalloutLabel>Label</Caliper.CalloutLabel>
            </Caliper.Callout>
          </Caliper.Frame>
          <Outside />
        </Caliper.Canvas>
      </Caliper.Root>
      <CaliperRoot>
        <CaliperCaption>Caption</CaliperCaption>
      </CaliperRoot>
      <Caliper.Legend />
    </>
  );
}
"#,
    );
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    assert!(output.hooks.is_empty());
    assert!(output.code.contains("<Caliper.Callout anchors="));
    assert!(output.code.contains("return <Caliper.Legend />;"));
    insta::assert_snapshot!(output.code);
}

#[test]
fn leaves_ark_kit_parts_alone_without_a_paired_root() {
    let output = run(r#"import { Caliper } from "@isbatak/ark-caliper/react";

export function App() {
  return (
    <Caliper.Legend>
      <Caliper.LegendItem>Item</Caliper.LegendItem>
    </Caliper.Legend>
  );
}
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(!output.changed());
}
