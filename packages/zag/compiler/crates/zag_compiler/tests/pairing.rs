use std::fs;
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

fn barrel_app(name: &str, files: &[(&str, &str)]) -> PathBuf {
    let root = Path::new(env!("CARGO_TARGET_TMPDIR"))
        .join(format!("pairing-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&root);
    for (file, source) in files {
        let path = root.join(file);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, source).unwrap();
    }
    root.canonicalize().unwrap().join("App.tsx")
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
    assert_eq!(hook_names(&output), ["useTabsRoot"]);
    let [root] = output.hooks.as_slice() else {
        panic!("one hook module");
    };
    assert!(root.id.starts_with(HOOK_MODULE_PREFIX));
    assert_parses(&root.code);
    assert!(root.code.contains("\"use no memo\""));
    assert!(root.code.contains("export { useTabsRoot };"));
    assert!(!root.code.contains("forwardRef(("));
    assert!(!output.code.contains("zag$render"));
    assert!(!output.code.contains("zag$api"));
    assert!(output.code.contains(
        "<ark.button {...mergeProps(tabsApi.getTriggerProps({ value: \"b\", disabled: true }), {})} state={tabsApi.getTriggerState({ value: \"b\", disabled: true })}>B</ark.button>"
    ));
    assert!(output.code.contains("<Tabs.Content value=\"a\">"));
    insta::assert_snapshot!(normalize_paths(&output.code));
    insta::assert_snapshot!("paired_tabs_root_module", normalize_paths(&root.code));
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
    assert_eq!(hook_names(&output), ["TabsRoot", "slot"]);
    assert!(
        output
            .code
            .contains("<TabsRoot defaultValue=\"a\" zag$render={((tabsSlots) => (tabsApi) => <>")
    );
    assert!(
        output
            .code
            .contains("{slot(tabsSlots, 0, () => (<Triggers />))}")
    );
    assert!(output.code.contains("</>)({})} />"));
    assert!(output.code.contains("<Tabs.List>"));
    assert!(output.code.contains("<Tabs.Trigger value=\"a\">"));
    insta::assert_snapshot!(normalize_paths(&output.code));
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

export function CheckboxPart() {
  return (
    <Checkbox.Root>
      <Checkbox.Label>Label</Checkbox.Label>
      <Checkbox.Control>
        <Checkbox.Indicator>x</Checkbox.Indicator>
      </Checkbox.Control>
    </Checkbox.Root>
  );
}

export function SwitchPart({ open }: { open: boolean }) {
  return (
    <Switch.Root>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      {open && <Switch.Label>On</Switch.Label>}
    </Switch.Root>
  );
}

export function ToggleGroupPart({ open }: { open: boolean }) {
  return (
    <ToggleGroup.Root>
      {open ? <ToggleGroup.Item value="a">A</ToggleGroup.Item> : null}
    </ToggleGroup.Root>
  );
}

export function TooltipPart() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>Hover</Tooltip.Trigger>
    </Tooltip.Root>
  );
}

export function PopoverPart() {
  return (
    <Popover.Root>
      <Popover.Anchor>
        <Popover.Indicator />
      </Popover.Anchor>
    </Popover.Root>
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
            "useCheckboxRoot",
            "usePopoverRoot",
            "useSwitchRoot",
            "useToggleGroupRoot",
            "useTooltipRoot",
        ]
    );
    insta::assert_snapshot!(normalize_paths(&output.code));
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
    assert_eq!(hook_names(&output), ["slot"]);
    assert!(output.code.contains("<Caliper.Callout anchors="));
    assert!(output.code.contains("return <Caliper.Legend />;"));
    insta::assert_snapshot!(normalize_paths(&output.code));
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

const BARREL_TABS: &str = r#"import { Tabs, TabsRoot, TabList, TabTrigger } from "./ui";

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">A content</Tabs.Content>
    </Tabs.Root>
  );
}

export function Flat() {
  return (
    <TabsRoot defaultValue="b">
      <TabList>
        <TabTrigger value="b">B</TabTrigger>
      </TabList>
    </TabsRoot>
  );
}
"#;

#[test]
fn pairs_ark_parts_imported_through_user_barrels() {
    let app = barrel_app(
        "ark",
        &[
            ("ui/index.ts", "export * from \"./tabs\";\n"),
            (
                "ui/tabs.ts",
                "export { Tabs } from \"@ark-ui/react\";\nexport * from \"@ark-ui/react/tabs\";\n",
            ),
        ],
    );
    let output = transform(BARREL_TABS, &app);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(output.changed());
    assert_parses(&output.code);
    assert_eq!(hook_names(&output), ["useTabsRoot"]);
    let direct = run(&BARREL_TABS.replace("\"./ui\"", "\"@ark-ui/react/tabs\""));
    assert_eq!(
        output.code.replace("\"./ui\"", "\"@ark-ui/react/tabs\""),
        direct.code
    );
    assert_eq!(output.hooks, direct.hooks);
    assert!(
        output
            .dependencies
            .contains(&app.with_file_name("ui/tabs.ts"))
    );
    insta::assert_snapshot!(normalize_paths(&output.code));
}

#[test]
fn keeps_a_barrel_root_on_context_when_the_barrel_context_hook_is_read() {
    let app = barrel_app(
        "escape",
        &[(
            "ui.ts",
            "export { Tabs, useTabsContext as useTabs } from \"@ark-ui/react\";\n",
        )],
    );
    let output = transform(
        r#"import { Tabs, useTabs } from "./ui";

function Value() {
  return <p>{useTabs().value}</p>;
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
        &app,
    );
    assert!(!output.changed());
    assert_eq!(
        messages(&output),
        [
            "info[context-escape] @ark-ui/react: the context of <Tabs.Root> is read by useTabs(), so it escapes and its parts keep reading context (71..78)"
        ]
    );
}

#[test]
fn leaves_user_components_from_relative_imports_alone() {
    let app = barrel_app(
        "wrapped",
        &[(
            "ui.tsx",
            "import { Tabs as ArkTabs } from \"@ark-ui/react\";\nexport const Tabs = { ...ArkTabs, Root: (props: object) => <ArkTabs.Root {...props} /> };\n",
        )],
    );
    let output = transform(
        r#"import { Tabs } from "./ui";

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  );
}
"#,
        &app,
    );
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(!output.changed());
}

#[test]
fn pairs_ark_kit_caliper_parts_imported_through_user_barrels() {
    let app = barrel_app(
        "caliper",
        &[(
            "ui.ts",
            "export { Caliper } from \"@isbatak/ark-caliper/react\";\n",
        )],
    );
    let output = transform(
        r#"import { Caliper } from "./ui";

export function App() {
  return (
    <Caliper.Root id="caliper">
      <Caliper.Canvas>
        <Caliper.Frame magnify={2}>
          <Caliper.Subject>Subject</Caliper.Subject>
        </Caliper.Frame>
      </Caliper.Canvas>
    </Caliper.Root>
  );
}
"#,
        &app,
    );
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    assert!(output.hooks.is_empty());
    assert!(
        output
            .code
            .contains("<Caliper.Root.zag$paired id=\"caliper\" zag$render={(caliperApi) =>")
    );
    assert!(
        output
            .code
            .contains("<Caliper.Frame.zag$paired zag$api={caliperApi} magnify={2}>")
    );
}

#[test]
fn inlines_paired_part_attributes_into_merge_props() {
    let output = run(r##"import { useRef } from "react";
import { Tabs } from "@ark-ui/react/tabs";
import { Tooltip } from "@ark-ui/react/tooltip";

export function App({ id, onTab }: { id: string; onTab: () => void }) {
  const list = useRef(null);
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List ref={list} className="list" data-size="lg" aria-label='Sections'>
        <Tabs.Trigger key="a" value="a" disabled={false} onClick={onTab} asChild>
          <a href="#a">A</a>
        </Tabs.Trigger>
        <Tabs.Trigger className="dynamic" value={id} disabled={undefined}>Dynamic</Tabs.Trigger>
        <Tabs.Trigger value="c" title={<Tooltip.Root><Tooltip.Trigger>Tip</Tooltip.Trigger></Tooltip.Root>}>C</Tabs.Trigger>
        <Tabs.Trigger value="&amp;">Entity</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  );
}
"##);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    assert_eq!(
        hook_names(&output),
        [
            "TabTrigger",
            "TabsRoot",
            "TooltipRoot",
            "slot",
            "splitPartProps"
        ]
    );
    let split = output
        .hooks
        .iter()
        .find(|hook| hook.name == "splitPartProps")
        .unwrap();
    assert_parses(&split.code);
    insta::assert_snapshot!("split_part_props_module", normalize_paths(&split.code));
    assert!(output.code.contains(
        "<ark.div {...mergeProps(tabsApi.getListProps(), { className: \"list\", \"data-size\": \"lg\", \"aria-label\": \"Sections\" })} ref={list}>"
    ));
    assert!(output.code.contains(
        "<ark.button key=\"a\" {...mergeProps(tabsApi.getTriggerProps({ value: \"a\", disabled: false }), { onClick: onTab, asChild: true })} state={tabsApi.getTriggerState({ value: \"a\", disabled: false })}>"
    ));
    assert!(output.code.contains(
        "<ark.button {...splitPartProps(tabsApi, \"getTriggerProps\", \"getTriggerState\", [\"disabled\", \"value\"], { className: \"dynamic\", value: id, disabled: undefined })}>Dynamic</ark.button>"
    ));
    assert!(
        output
            .code
            .contains("<TabTrigger zag$api={tabsApi} value=\"c\" title={<TooltipRoot zag$render={(tooltipApi) => (<ark.button")
    );
    assert!(
        output
            .code
            .contains("<TabTrigger zag$api={tabsApi} value=\"&amp;\">Entity</TabTrigger>")
    );
    insta::assert_snapshot!(normalize_paths(&output.code));
}

#[test]
fn inlines_paired_parts_that_read_presence_or_omit_props() {
    let output = run(r#"import { Checkbox } from "@ark-ui/react/checkbox";
import { Menu } from "@ark-ui/react/menu";
import { Popover } from "@ark-ui/react/popover";
import { Tooltip } from "@ark-ui/react/tooltip";

export function CheckboxApp({ open, mixed }: { open: boolean; mixed: boolean }) {
  return (
    <Checkbox.Root>
      <Checkbox.Control>
        <Checkbox.Indicator>x</Checkbox.Indicator>
        <Checkbox.Indicator indeterminate hidden={false}>-</Checkbox.Indicator>
        <Checkbox.Indicator indeterminate={mixed}>?</Checkbox.Indicator>
        <Checkbox.Indicator indeterminate={mixed || open}>!</Checkbox.Indicator>
      </Checkbox.Control>
    </Checkbox.Root>
  );
}

export function PopoverApp({ open, id }: { open: boolean; id: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger className="trigger">Open</Popover.Trigger>
      <Popover.Trigger value={id}>Dynamic</Popover.Trigger>
      <Popover.Positioner>
        <Popover.Content>Body</Popover.Content>
      </Popover.Positioner>
      {open && <Popover.Positioner key="second" />}
    </Popover.Root>
  );
}

export function TooltipApp() {
  return (
    <Tooltip.Root>
      <Tooltip.Positioner>
        <Tooltip.Content>Tip</Tooltip.Content>
      </Tooltip.Positioner>
    </Tooltip.Root>
  );
}

export function App() {
  return (
    <>
      <Popover.Root>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <Popover.Trigger>Nested</Popover.Trigger>
          </Tooltip.Trigger>
        </Tooltip.Root>
      </Popover.Root>
      <Menu.Root>
        <Menu.Trigger>Menu</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="a">A</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
    </>
  );
}
"#);
    assert_parses(&output.code);
    for hook in &output.hooks {
        assert_parses(&hook.code);
    }
    let code = normalize_paths(&output.code);
    assert!(code.contains(
        "<ark.div {...mergeProps(checkboxApi.getIndicatorProps(), {})} hidden={!((void 0) ? checkboxApi.indeterminate : checkboxApi.checked)}>x</ark.div>"
    ));
    assert!(code.contains(
        "<ark.div {...mergeProps(checkboxApi.getIndicatorProps(), { hidden: false })} hidden={!(true ? checkboxApi.indeterminate : checkboxApi.checked)}>-</ark.div>"
    ));
    assert!(code.contains(
        "hidden={!(mixed ? checkboxApi.indeterminate : checkboxApi.checked)}>?</ark.div>"
    ));
    assert!(
        code.contains("<CheckboxIndicator zag$api={checkboxApi} indeterminate={mixed || open}>")
    );
    assert!(code.contains("const [popoverApi, popoverPresence] = usePopoverRoot({});"));
    assert!(code.contains(
        "<PopoverProvider value={popoverApi}><PresenceProvider value={popoverPresence}>"
    ));
    assert!(code.contains(
        "<ark.button {...mergeProps(unmountedProps(popoverApi.getTriggerProps({}), popoverPresence, [\"aria-controls\"]), { className: \"trigger\" })} state={popoverApi.getTriggerState({})}>Open</ark.button>"
    ));
    assert!(code.contains(
        "<ark.button {...splitPartProps(popoverApi, \"getTriggerProps\", \"getTriggerState\", [\"value\"], { value: id }, popoverPresence, [\"aria-controls\"])}>Dynamic</ark.button>"
    ));
    assert!(code.contains(
        "{popoverPresence.unmounted ? null : <ark.div {...mergeProps(popoverApi.getPositionerProps(), {})} state={popoverApi.getPositionerState()}>"
    ));
    assert!(code.contains(
        "{open && (popoverPresence.unmounted ? null : <ark.div key=\"second\" {...mergeProps(popoverApi.getPositionerProps(), {})} state={popoverApi.getPositionerState()} />)}"
    ));
    assert!(code.contains(
        "<TooltipProvider value={tooltipApi}><PresenceProvider value={tooltipPresence}>\n      {tooltipPresence.unmounted ? null : <ark.div {...mergeProps(tooltipApi.getPositionerProps(), {})}>"
    ));
    assert!(code.contains("<PopoverTrigger zag$api={popoverApi2}>Nested</PopoverTrigger>"));
    let unmounted = output
        .hooks
        .iter()
        .find(|hook| hook.name == "unmountedProps")
        .unwrap();
    insta::assert_snapshot!("unmounted_props_module", unmounted.code);
    let popover_root = output
        .hooks
        .iter()
        .find(|hook| hook.name == "usePopoverRoot")
        .unwrap();
    assert!(
        popover_root
            .code
            .contains("return [popover, presence, { value: popover }, { value: presence }];")
    );
    insta::assert_snapshot!(
        "paired_popover_root_hook_module",
        normalize_paths(&popover_root.code)
    );
    insta::assert_snapshot!(code);
}

#[test]
fn hoists_paired_roots_into_hooks_only_on_the_unconditional_return() {
    let output = run(r#"import { memo, useRef } from "react";
import { Tabs } from "@ark-ui/react/tabs";
import { Popover } from "@ark-ui/react/popover";
import { LocaleProvider } from "@ark-ui/react/locale";

export function Hoisted({ rest }: { rest: object }) {
  const root = useRef(null);
  return (
    <div>
      <Tabs.Root key="k" ref={root} {...rest} defaultValue="a" className="tabs" data-x="1" loopFocus>
        <Tabs.List />
        <Tabs.Content value="a">A</Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

export function KeyedPopover({ label }: { label: string }) {
  return (
    <div>
      <Popover.Root key="p">
        <Popover.Trigger>Open {1 + 1} {label ? "x" : `y`}</Popover.Trigger>
      </Popover.Root>
    </div>
  );
}

export function Labelled({ label }: { label: string }) {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>{label}</Tabs.List>
    </Tabs.Root>
  );
}

export function Siblings() {
  return (
    <div>
      <Tabs.Root defaultValue="a">
        <Tabs.List />
      </Tabs.Root>
      <Tabs.Root defaultValue="b">
        <Tabs.List />
      </Tabs.Root>
    </div>
  );
}

function Panel() {
  return <p>Panel</p>;
}

export function NextToComponent() {
  return (
    <div>
      <Panel />
      <Tabs.Root defaultValue="a">
        <Tabs.List />
      </Tabs.Root>
    </div>
  );
}

export function ComponentInContent() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List />
      <Tabs.Content value="a">
        <Panel />
      </Tabs.Content>
    </Tabs.Root>
  );
}

export function UnderProvider() {
  return (
    <LocaleProvider locale="ar-SA">
      <Tabs.Root defaultValue="a">
        <Tabs.List />
      </Tabs.Root>
    </LocaleProvider>
  );
}

export function Early({ hidden }: { hidden: boolean }) {
  if (hidden) return null;
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List />
    </Tabs.Root>
  );
}

export function Conditional({ open }: { open: boolean }) {
  return (
    <div>
      {open && (
        <Tabs.Root defaultValue="a">
          <Tabs.List />
        </Tabs.Root>
      )}
    </div>
  );
}

export const Arrow = () => (
  <Tabs.Root defaultValue="a">
    <Tabs.List />
  </Tabs.Root>
);

export const Bare = memo(() => <Tabs.Root defaultValue="b"><Tabs.List /></Tabs.Root>);

export function Mapped({ items }: { items: string[] }) {
  return items.map((item) => {
    return (
      <Tabs.Root key={item} defaultValue={item}>
        <Tabs.List />
      </Tabs.Root>
    );
  });
}

function render() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List />
    </Tabs.Root>
  );
}

export function useTabsElement() {
  return render();
}

export const Inner = () => {
  return (
    <Tabs.Root defaultValue="a" title="a &amp; b">
      <Tabs.List />
    </Tabs.Root>
  );
};
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    let code = normalize_paths(&output.code);
    assert!(code.contains(
        "  const root = useRef(null);\n  const [tabsApi, , , renderStrategyProps, tabsRootProps] = useTabsRoot({ ...rest, defaultValue: \"a\", className: \"tabs\", \"data-x\": \"1\", loopFocus: true });\n  return ("
    ));
    assert!(code.contains(
        "<TabsProvider key=\"k\" value={tabsApi}><RenderStrategyPropsProvider {...renderStrategyProps}><ark.div {...tabsRootProps} ref={root}>"
    ));
    assert!(code.contains(
        "<PopoverProvider key=\"p\" value={popoverApi}><PresenceProvider value={popoverPresence}>"
    ));
    assert!(code.contains(
        "export const Arrow = () => {\n  const [tabsApi10, , , , tabsRootProps2] = useTabsRoot({ defaultValue: \"a\" });\n  return (\n  <ark.div {...tabsRootProps2}>"
    ));
    assert!(code.contains(
        "export const Bare = memo(() => {\n  const [tabsApi11, , , , tabsRootProps3] = useTabsRoot({ defaultValue: \"b\" });\n  return <ark.div {...tabsRootProps3}>"
    ));
    assert!(
        code.contains("  const [popoverApi, popoverPresence] = usePopoverRoot({});\n  return (")
    );
    assert!(code.contains("<TabsRoot defaultValue=\"a\" zag$render={((tabsSlots) => (tabsApi2) => (<ark.div {...mergeProps(tabsApi2.getListProps(), {})}>{slot(tabsSlots, 0, () => (label))}</ark.div>))({})} />"));
    assert!(
        code.contains("      <Panel />\n      <TabsRoot defaultValue=\"a\" zag$render={(tabsApi5)")
    );
    assert!(
        code.contains("<TabsRoot defaultValue=\"a\" zag$render={((tabsSlots2) => (tabsApi6) => <>")
    );
    assert!(code.contains("{slot(tabsSlots2, 0, () => (<Tabs.Content value=\"a\">"));
    assert_eq!(code.matches("useTabsRoot(").count(), 3);
    assert_eq!(code.matches("<TabsRoot ").count(), 11);
    for hook in &output.hooks {
        assert_parses(&hook.code);
    }
    insta::assert_snapshot!(code);
}

#[test]
fn hooked_root_literal_props_specialise_the_machine_hook() {
    let output = run(r#"import { Tabs } from "@ark-ui/react/tabs";
import { Popover } from "@ark-ui/react/popover";
import { Checkbox } from "@ark-ui/react/checkbox";

export function Vertical() {
  return (
    <Tabs.Root defaultValue="a" orientation="vertical" activationMode="manual" className="tabs">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  );
}

export function AlsoVertical() {
  return (
    <Tabs.Root activationMode="manual" orientation="vertical" defaultValue="b">
      <Tabs.List />
    </Tabs.Root>
  );
}

export function Plain() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List />
    </Tabs.Root>
  );
}

export function Spread({ rest }: { rest: object }) {
  return (
    <Tabs.Root orientation="vertical" {...rest}>
      <Tabs.List />
    </Tabs.Root>
  );
}

export function Disabled() {
  return (
    <Checkbox.Root disabled>
      <Checkbox.Control />
    </Checkbox.Root>
  );
}

export function Modal() {
  return (
    <Popover.Root modal lazyMount>
      <Popover.Trigger>Open</Popover.Trigger>
    </Popover.Root>
  );
}
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    for hook in &output.hooks {
        assert_parses(&hook.code);
    }
    let code = normalize_paths(&output.code);
    assert!(code.contains(
        "useTabsRoot({ defaultValue: \"a\", orientation: \"vertical\", activationMode: \"manual\", className: \"tabs\" })"
    ));
    assert!(code.contains(
        "useTabsRoot({ activationMode: \"manual\", orientation: \"vertical\", defaultValue: \"b\" })"
    ));
    assert!(code.contains("useTabsRoot2({ defaultValue: \"a\" })"));
    assert!(code.contains("useTabsRoot2({ orientation: \"vertical\", ...rest })"));
    assert!(hook_names(&output).iter().all(|name| name != "useCheckbox"));
    let hook = |name: &str| -> Vec<&zag_compiler::HookModule> {
        output
            .hooks
            .iter()
            .filter(|hook| hook.name == name)
            .collect()
    };
    let roots = hook("useTabsRoot");
    assert_eq!(roots.len(), 2);
    let [use_tabs] = hook("useTabs")[..] else {
        panic!("one useTabs copy")
    };
    let [tabs] = hook("useTabsMachine")[..] else {
        panic!("one tabs machine hook")
    };
    let specialised = roots
        .iter()
        .find(|root| root.code.contains(&format!("from \"{}\"", use_tabs.id)))
        .expect("a root hook imports the useTabs copy");
    let plain = roots.iter().find(|root| root.id != specialised.id).unwrap();
    assert!(
        normalize_paths(&plain.code)
            .contains("from \"<node_modules>/@ark-ui/react/dist/components/tabs/use-tabs.js\"")
    );
    assert!(use_tabs.code.contains(&format!("from \"{}\"", tabs.id)));
    assert!(use_tabs.code.contains(
        "useTabsMachine({ ...machineProps, activationMode: \"manual\", orientation: \"vertical\" }, normalizeProps)"
    ));
    assert!(!tabs.code.contains("selectOnFocusGuard"));
    assert!(tabs.code.contains("\"aria-orientation\": \"vertical\""));
    let [use_popover] = hook("usePopover")[..] else {
        panic!("one usePopover copy")
    };
    assert!(
        use_popover
            .code
            .contains("usePopoverMachine({ ...machineProps, modal: true }, normalizeProps)")
    );
    assert!(
        hook("usePopoverRoot")[0]
            .code
            .contains(&format!("from \"{}\"", use_popover.id))
    );
    insta::assert_snapshot!(code);
    insta::assert_snapshot!("specialised_use_tabs_copy", normalize_paths(&use_tabs.code));
}

#[test]
fn copied_roots_build_non_part_children_outside_the_render_callback() {
    let output = run(r#"import { Tabs } from "@ark-ui/react/tabs";
import { Popover } from "@ark-ui/react/popover";

function Row({ id }: { id: string }) {
  return <p>{id}</p>;
}

export function Dashboard({ rows, label }: { rows: string[]; label: string }) {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">{label}</Tabs.Trigger>
        <Tabs.Trigger value="b">B</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">
        {rows.map((id) => (
          <Row key={id} id={id} />
        ))}
      </Tabs.Content>
      <div className="aside">
        <Popover.Root>
          <Popover.Trigger>Open</Popover.Trigger>
          <Tabs.Trigger value="c">C</Tabs.Trigger>
          <Row id="nested" />
          <Popover.Positioner>
            <Popover.Content>
              <Row id="content" />
            </Popover.Content>
          </Popover.Positioner>
        </Popover.Root>
        <span>{"literal"}</span>
      </div>
      {label}
    </Tabs.Root>
  );
}
"#);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_parses(&output.code);
    let code = normalize_paths(&output.code);
    assert_eq!(code.matches("zag$render={((").count(), 1);
    assert!(code.contains("<PopoverRoot zag$render={(popoverApi, popoverPresence) => <>"));
    assert!(code.contains("{slot(tabsSlots, 0, () => (label))}</ark.button>"));
    assert!(code.contains(
        "{slot(tabsSlots, 1, () => (<Tabs.Content value=\"a\">\n        {rows.map((id) => ("
    ));
    assert!(code.contains("{slot(tabsSlots, 2, () => (<Row id=\"nested\" />))}"));
    assert!(code.contains("{slot(tabsSlots, 3, () => (<Popover.Content>"));
    assert!(code.contains("{slot(tabsSlots, 4, () => (<span>{\"literal\"}</span>))}"));
    assert!(code.contains("{slot(tabsSlots, 5, () => (label))}\n    </>)({})} />"));
    assert!(!code.contains("popoverSlots"));
    assert!(code.contains(">Open</ark.button>"));
    assert!(code.contains(">C</ark.button>"));
    let slot = output
        .hooks
        .iter()
        .find(|hook| hook.name == "slot")
        .expect("slot module");
    assert_parses(&slot.code);
    assert!(slot.code.contains("new WeakMap()"));
    insta::assert_snapshot!(code);
}

#[test]
fn lists_workspace_machine_sources_as_dependencies() {
    let path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../../../ark/caliper/src/react/caliper.tsx")
        .canonicalize()
        .unwrap();
    let output = transform(&fs::read_to_string(&path).unwrap(), &path);
    assert!(output.changed());
    let dependencies: Vec<String> = output
        .dependencies
        .iter()
        .map(|path| normalize_paths(&path.to_string_lossy()))
        .collect();
    for file in ["caliper.machine.ts", "caliper.connect.ts"] {
        let file = format!("<root>/packages/zag/caliper/src/{file}");
        assert!(dependencies.contains(&file), "{file} in {dependencies:#?}");
    }
}
