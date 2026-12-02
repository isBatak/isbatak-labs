use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_parser::Parser;
use oxc_semantic::SemanticBuilder;
use oxc_sourcemap::SourceMap;
use oxc_span::SourceType;
use zag_compiler::{
    DiagnosticCode, HOOK_MODULE_PREFIX, HookStrategy, MachineLoader, MemoMode, Severity,
    TransformOptions, TransformOutput, transform, transform_with_options,
};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
}

fn app_path() -> PathBuf {
    package_root().join("App.tsx")
}

fn run(source: &str) -> TransformOutput {
    transform(source, &app_path())
}

fn run_shared_at(source: &str, path: &Path) -> TransformOutput {
    transform_with_options(
        &MachineLoader::new(),
        source,
        path,
        &TransformOptions {
            hook_strategy: HookStrategy::Shared,
            ..TransformOptions::default()
        },
    )
}

fn run_shared(source: &str) -> TransformOutput {
    run_shared_at(source, &app_path())
}

fn run_with(source: &str, hook_strategy: HookStrategy, memo: MemoMode) -> TransformOutput {
    transform_with_options(
        &MachineLoader::new(),
        source,
        &app_path(),
        &TransformOptions {
            hook_strategy,
            memo,
        },
    )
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

fn assert_valid_module(code: &str) {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::tsx()).parse();
    assert!(parsed.diagnostics.is_empty(), "{:?}", parsed.diagnostics);
    let semantic = SemanticBuilder::new()
        .with_check_syntax_error(true)
        .build(&parsed.program);
    assert!(
        semantic.diagnostics.is_empty(),
        "{:?}",
        semantic.diagnostics
    );
}

fn messages(output: &TransformOutput) -> Vec<String> {
    output.diagnostics.iter().map(ToString::to_string).collect()
}

const TABS_APP: &str = r#"import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useId } from "react";

export function Tabs({ onValueChange }: { onValueChange?: (value: string) => void }) {
  const service = useMachine(tabs.machine, { id: useId(), defaultValue: "a", onValueChange });
  const api = tabs.connect(service, normalizeProps);
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "a" })}>A</button>
      </div>
    </div>
  );
}
"#;

#[test]
fn transforms_a_raw_tabs_call_site() {
    let output = run(TABS_APP);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert!(output.changed());
    assert_valid_module(&output.code);
    insta::assert_snapshot!(normalize_paths(&output.code));
}

#[test]
fn maps_user_code_back_to_the_original_positions() {
    let output = run(TABS_APP);
    let map = SourceMap::from_json_string(output.map.as_deref().unwrap()).unwrap();
    let lookup = map.generate_lookup_table();
    for needle in [
        "api.getListProps",
        "useId()",
        "onValueChange }",
        "export function Tabs",
    ] {
        let generated = position(&output.code, needle);
        let original = position(TABS_APP, needle);
        let token = map
            .lookup_token(&lookup, generated.0, generated.1)
            .unwrap_or_else(|| panic!("no token for {needle}"));
        assert_eq!(
            (token.get_src_line(), token.get_src_col()),
            original,
            "{needle}"
        );
    }
    let hook_call = position(&output.code, "useTabsMachine({");
    let token = map.lookup_token(&lookup, hook_call.0, hook_call.1).unwrap();
    assert_eq!(
        (token.get_src_line(), token.get_src_col()),
        position(TABS_APP, "useMachine(tabs.machine")
    );
    assert_eq!(
        map.get_source(0),
        Some(app_path().to_string_lossy().as_ref())
    );
    assert_eq!(map.get_source_content(0), Some(TABS_APP));
}

fn position(code: &str, needle: &str) -> (u32, u32) {
    let offset = code
        .find(needle)
        .unwrap_or_else(|| panic!("{needle} not found"));
    let before = &code[..offset];
    let line = before.matches('\n').count() as u32;
    let column = before.rsplit('\n').next().unwrap().encode_utf16().count() as u32;
    (line, column)
}

#[test]
fn leaves_modules_without_call_sites_unchanged() {
    for source in [
        "export const a = 1;\n",
        "import * as tabs from \"@zag-js/tabs\";\nexport const parts = tabs.anatomy;\n",
        "import { useMachine } from \"@zag-js/react\";\nimport { machine } from \"./machine\";\nexport function A() { const s = useMachine(machine, {}); return s; }\n",
    ] {
        let output = run(source);
        assert_eq!(output.code, source);
        assert!(!output.changed());
        assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    }
}

#[test]
fn respects_use_no_zag() {
    let module = format!("\"use no zag\";\n{TABS_APP}");
    let function = TABS_APP.replace("=> void }) {\n", "=> void }) {\n  \"use no zag\";\n");
    assert_ne!(function, TABS_APP);
    for source in [module, function] {
        let output = run(&source);
        assert_eq!(output.code, source);
        assert!(!output.changed());
        assert_eq!(output.diagnostics.len(), 1);
        assert_eq!(output.diagnostics[0].code, DiagnosticCode::OptedOut);
        assert_eq!(output.diagnostics[0].severity, Severity::Warning);
    }
}

#[test]
fn keeps_unsupported_call_sites_on_the_runtime() {
    let cases = [
        (
            "const service = useMachine(tabs.machine, { id: \"t\" });\n  const api = useMemo(() => tabs.connect(service, normalizeProps), []);",
            "connect called in a different function than useMachine",
        ),
        (
            "let service = useMachine(tabs.machine, { id: \"t\" });\n  const api = tabs.connect(service, normalizeProps);",
            "useMachine result that is not assigned to a const",
        ),
        (
            "const service = useMachine(tabs.machine, { id: \"t\" });\n  const normalize = normalizeProps;\n  const api = tabs.connect(service, normalize);",
            "connect normalize argument that is not a module-level binding",
        ),
        (
            "const service = useMachine(tabs.machine, { id: \"t\" });\n  const api = popover.connect(service, normalizeProps);",
            "passed to the connect of @zag-js/popover",
        ),
        (
            "const service = useMachine(tabs.machine, { id: \"t\" });\n  return service;",
            "useMachine without a matching connect",
        ),
    ];
    for (body, expected) in cases {
        let source = format!(
            "import * as tabs from \"@zag-js/tabs\";\nimport * as popover from \"@zag-js/popover\";\nimport {{ normalizeProps, useMachine }} from \"@zag-js/react\";\nimport {{ useMemo }} from \"react\";\n\nexport function Tabs() {{\n  {body}\n  return api;\n}}\n"
        );
        let output = run(&source);
        assert_eq!(output.code, source, "{expected}");
        let found = messages(&output);
        assert_eq!(found.len(), 1, "{found:?}");
        assert!(found[0].contains(expected), "{found:?} vs {expected}");
        assert_eq!(
            output.diagnostics[0].code,
            DiagnosticCode::UnsupportedConstruct
        );
        let span = output.diagnostics[0].span;
        assert!(
            source[span.start as usize..span.end as usize].starts_with("useMachine(tabs.machine"),
            "{expected}"
        );
    }
}

const NESTED_MENUS_APP: &str = r#"import * as menu from "@zag-js/menu";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useEffect } from "react";

export function Menus() {
  const serviceApi = "taken";
  const service = useMachine(menu.machine, { id: "root" });
  const api = menu.connect(service, normalizeProps);
  const subService = useMachine(menu.machine, { id: "sub" });
  const subApi = menu.connect(subService, normalizeProps);
  useEffect(() => {
    api.setChild(subService);
    subApi.setParent(service);
  }, []);
  return <div {...api.getTriggerItemProps(subApi)}>{serviceApi}</div>;
}

export function Plain() {
  const service = useMachine(menu.machine, { id: "plain" });
  const api = menu.connect(service, normalizeProps);
  return <button {...api.getTriggerProps()} />;
}
"#;

const NESTED_MENUS_ESCAPE: &str = "info[api-escape] @zag-js/menu: subApi is passed to api.getTriggerItemProps(), so it escapes and its prop getters stay behind the generated hook (557..563)";

const ARK_USE_TABS_ESCAPE: &str = "info[api-escape] @zag-js/tabs: the connect result is returned from useTabs, so it escapes and its prop getters stay behind the generated hook (629..666)";

#[test]
fn exposes_the_service_facade_when_the_service_escapes() {
    let output = run(NESTED_MENUS_APP);
    assert_eq!(messages(&output), [NESTED_MENUS_ESCAPE]);
    assert_valid_module(&output.code);
    let code = &output.code;
    assert!(code.contains(
        "const [serviceApi2, service] = useMenuMachine({ id: \"root\" }, normalizeProps);"
    ));
    assert!(code.contains(
        "const [subServiceApi, subService] = useMenuMachine({ id: \"sub\" }, normalizeProps);"
    ));
    assert!(code.contains("const subApi = subServiceApi;"));
    assert!(code.contains(
        "const [serviceApi2, service] = useMenuMachine({ id: \"plain\" }, normalizeProps);"
    ));
    assert_eq!(code.matches("const api = serviceApi2;").count(), 2);
    assert!(code.contains("subApi.setParent(service);"));
    assert_eq!(code.matches("function useMenuMachine(").count(), 1);
    assert!(code.contains("}, machineService];"));
    assert!(!code.contains("useMachine(menu.machine"));
}

#[test]
fn returns_only_the_api_when_no_service_escapes() {
    let source = NESTED_MENUS_APP
        .split("export function Plain")
        .nth(1)
        .map(|plain| format!("import * as menu from \"@zag-js/menu\";\nimport {{ normalizeProps, useMachine }} from \"@zag-js/react\";\n\nexport function Plain{plain}"))
        .unwrap();
    let output = run(&source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert!(
        output
            .code
            .contains("const service = useMenuMachine({ id: \"plain\" }, normalizeProps);")
    );
    assert!(output.code.contains("const api = service;"));
    assert!(!output.code.contains("machineService]"));
}

#[test]
fn reports_unresolved_machines_at_the_call_site() {
    let source = "import * as missing from \"@zag-js/does-not-exist\";\nimport { normalizeProps, useMachine } from \"@zag-js/react\";\nexport function A() {\n  const service = useMachine(missing.machine);\n  return missing.connect(service, normalizeProps);\n}\n";
    let output = run(source);
    assert_eq!(output.code, source);
    assert_eq!(output.diagnostics.len(), 1);
    let diagnostic = &output.diagnostics[0];
    assert_eq!(diagnostic.code, DiagnosticCode::UnresolvedMachine);
    assert!(diagnostic.message.starts_with("@zag-js/does-not-exist: "));
    assert_eq!(
        &source[diagnostic.span.start as usize..diagnostic.span.end as usize],
        "useMachine(missing.machine)"
    );
}

#[test]
fn inlines_several_machines_without_name_clashes() {
    let source = r#""use client";
import * as tabs from "@zag-js/tabs";
import * as popover from "@zag-js/popover";
import * as tooltip from "@zag-js/tooltip";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useState as useReactState, useId } from "react";

const createScope = () => "user";
function useTabsMachine() {
  return createScope();
}

export function First() {
  const [count] = useReactState(0);
  const service = useMachine(tabs.machine, { id: useId() });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()}>{count}{useTabsMachine()}</div>;
}

export const Second = () => {
  const service = useMachine(tabs.machine);
  const api = tabs.connect(service, normalizeProps);
  const popoverService = useMachine(popover.machine, { id: "p" });
  const popoverApi = popover.connect(popoverService, normalizeProps);
  const tooltipService = useMachine(tooltip.machine, { id: "t" });
  const tooltipApi = tooltip.connect(tooltipService, normalizeProps);
  return <div {...api.getRootProps()} {...popoverApi.getTriggerProps()} {...tooltipApi.getTriggerProps()} />;
};
"#;
    let output = run(source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert_valid_module(&output.code);
    let code = &output.code;
    assert!(code.starts_with("\"use client\";\n"));
    assert_eq!(code.matches("function useTabsMachine2(").count(), 1);
    assert!(code.contains("const service = useTabsMachine2({ id: useId() }, normalizeProps);"));
    assert!(code.contains("const service = useTabsMachine2(undefined, normalizeProps);"));
    assert!(code.contains("const api = service;"));
    assert!(
        code.contains("const popoverService = usePopoverMachine({ id: \"p\" }, normalizeProps);")
    );
    assert!(code.contains("const tooltipApi = tooltipService;"));
    assert!(code.contains("const createScope = () => \"user\";"));
    assert!(code.contains("function createScope2("));
    assert!(code.contains("useReactState(() =>"));
    assert_eq!(code.matches("useState").count(), 1);
    assert!(!code.contains("\"@zag-js/dom-query\""));
    assert!(!code.contains("\"@zag-js/utils\""));
}

fn ark_module(relative: &str) -> (PathBuf, String) {
    let path = package_root()
        .join("node_modules/@ark-ui/react/dist/components")
        .join(relative)
        .canonicalize()
        .unwrap();
    let source = std::fs::read_to_string(&path).unwrap();
    (path, source)
}

fn module_head_and_region(code: &str, region: &str) -> String {
    let head = code
        .lines()
        .take_while(|line| {
            line.is_empty() || line.starts_with("\"use client\"") || line.starts_with("import ")
        })
        .collect::<Vec<_>>()
        .join("\n");
    let start = code.find(region).unwrap();
    format!("{head}\n// ...generated hook...\n{}", &code[start..])
}

#[test]
fn transforms_ark_use_tabs_in_node_modules() {
    let (path, source) = ark_module("tabs/use-tabs.js");
    assert!(path.to_string_lossy().contains("/node_modules/.pnpm/"));
    let output = transform(&source, &path);
    assert_eq!(messages(&output), [ARK_USE_TABS_ESCAPE]);
    assert!(output.changed());
    assert_valid_module(&output.code);
    assert!(output.code.starts_with("\"use client\";\n"));
    assert!(output.code.contains("function useTabsMachine("));
    insta::assert_snapshot!(normalize_paths(&module_head_and_region(
        &output.code,
        "//#region src/components/tabs/use-tabs.ts"
    )));
}

#[test]
fn leaves_ark_modules_without_a_call_site_unchanged() {
    let (path, source) = ark_module("tabs/tab-trigger.js");
    let output = transform(&source, &path);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(!output.changed());
    assert_eq!(output.code, source);
}

fn ark_caliper_path() -> PathBuf {
    package_root()
        .join("../../ark/caliper/src/react/caliper.tsx")
        .canonicalize()
        .unwrap()
}

#[test]
fn specialises_ark_kit_define_primitive_for_caliper() {
    let path = ark_caliper_path();
    let source = std::fs::read_to_string(&path).unwrap();
    let output = transform(&source, &path);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert!(output.changed());
    assert_valid_module(&output.code);
    assert_eq!(
        output
            .code
            .matches("function useZagCaliperMachine(")
            .count(),
        1
    );
    let start = output
        .code
        .find("const primitive = definePrimitive(")
        .unwrap();
    let end = start + output.code[start..].find("})").unwrap() + 2;
    insta::assert_snapshot!(&output.code[start..end]);
    let caliper_src = path
        .join("../../../../../zag/caliper/src")
        .canonicalize()
        .unwrap();
    let anatomy = caliper_src.join("caliper.anatomy.ts");
    assert!(
        output
            .code
            .contains(&format!("from \"{}\"", anatomy.to_string_lossy())),
        "relative imports of the TypeScript machine resolve to files"
    );
}

const PRIMITIVE_HEAD: &str = "import { definePrimitive } from \"@isbatak/ark-kit/react\";\nimport * as caliper from \"@isbatak/zag-caliper\";\nimport * as tabs from \"@zag-js/tabs\";\n";

fn run_primitive(body: &str) -> TransformOutput {
    transform(
        &format!("{PRIMITIVE_HEAD}{body}"),
        &ark_caliper_path().with_file_name("Fixture.tsx"),
    )
}

#[test]
fn specialises_a_define_primitive_given_the_machine_module() {
    let output = run_primitive("export const primitive = definePrimitive(caliper);\n");
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_valid_module(&output.code);
    assert!(output.code.contains(
        "export const primitive = definePrimitive({ ...caliper, useCompiledMachine: useZagCaliperMachine });"
    ));
}

#[test]
fn leaves_primitives_without_a_machine_alone() {
    let cases = [
        "export const p = definePrimitive({ connect: (normalize) => ({}) });\n",
        "export const p = definePrimitive({ create: () => ({ connect: () => ({}) }) });\n",
        "export const p = definePrimitive({ machine: caliper.machine, connect: caliper.connect, useCompiledMachine: f });\n",
    ];
    for body in cases {
        let output = run_primitive(body);
        assert_eq!(messages(&output), Vec::<String>::new(), "{body}");
        assert!(!output.changed(), "{body}");
    }
}

#[test]
fn keeps_unsupported_primitives_on_the_runtime() {
    let cases = [
        (
            "const m = caliper.machine;\nexport const p = definePrimitive({ machine: m, connect: caliper.connect });\n",
            "machine that is not `x.machine` of a Zag machine package",
        ),
        (
            "export const p = definePrimitive({ machine: caliper.machine, connect: tabs.connect });\n",
            "connect that is not the connect of @isbatak/zag-caliper",
        ),
        (
            "export const p = definePrimitive({ machine: caliper.machine });\n",
            "connect that is not the connect of @isbatak/zag-caliper",
        ),
        (
            "export const p = definePrimitive({ ...caliper, name: \"c\" });\n",
            "spread of a machine module",
        ),
    ];
    for (body, expected) in cases {
        let output = run_primitive(body);
        assert!(!output.changed(), "{expected}");
        let found = messages(&output);
        assert_eq!(found.len(), 1, "{found:?}");
        assert!(found[0].contains(expected), "{found:?} vs {expected}");
        let span = output.diagnostics[0].span;
        assert!(
            output.code[span.start as usize..span.end as usize].starts_with("definePrimitive(")
        );
    }
}

#[test]
fn respects_use_no_zag_for_primitives() {
    let output = transform(
        &format!("\"use no zag\";\n{PRIMITIVE_HEAD}export const p = definePrimitive(caliper);\n"),
        &ark_caliper_path().with_file_name("Fixture.tsx"),
    );
    assert!(!output.changed());
    assert_eq!(output.diagnostics[0].code, DiagnosticCode::OptedOut);
}

#[test]
fn parses_hook_strategies() {
    assert_eq!(HookStrategy::default(), HookStrategy::CallSite);
    assert_eq!("call-site".parse(), Ok(HookStrategy::CallSite));
    assert_eq!("shared".parse(), Ok(HookStrategy::Shared));
    let error = "inline".parse::<HookStrategy>().unwrap_err();
    assert_eq!(
        error.to_string(),
        "invalid hookStrategy \"inline\", expected \"call-site\" or \"shared\""
    );
    assert!(run(TABS_APP).hooks.is_empty());
}

#[test]
fn names_the_generated_hook_functions() {
    let call_site = run(TABS_APP);
    assert_eq!(call_site.hook_functions, vec!["useTabsMachine".to_string()]);
    let shared = run_shared(TABS_APP);
    assert!(shared.hook_functions.is_empty());
    assert_eq!(shared.hooks[0].name, "useTabsMachine");
    let renamed = TABS_APP.replace(
        "export function Tabs(",
        "const useTabsMachine = () => null;\n\nexport function Tabs(",
    );
    assert_eq!(
        run(&renamed).hook_functions,
        vec!["useTabsMachine2".to_string()]
    );
}

#[test]
fn transforms_a_raw_tabs_call_site_for_react_compiler() {
    let output = run_with(TABS_APP, HookStrategy::CallSite, MemoMode::Compiler);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert_valid_module(&output.code);
    assert!(!output.code.contains("useMemo"));
    assert!(!output.code.contains("const [["));
    assert_eq!(output.hook_functions, vec!["useTabsMachine".to_string()]);
    insta::assert_snapshot!(normalize_paths(&output.code));
}

#[test]
fn keys_shared_hook_modules_by_memo_mode() {
    let manual = run_with(TABS_APP, HookStrategy::Shared, MemoMode::Manual);
    assert_eq!(manual.hooks[0].id, run_shared(TABS_APP).hooks[0].id);
    let compiler = run_with(TABS_APP, HookStrategy::Shared, MemoMode::Compiler);
    assert!(compiler.diagnostics.is_empty(), "{:?}", messages(&compiler));
    assert_valid_module(&compiler.code);
    assert!(compiler.hooks[0].id.starts_with("zag:hook/tabs.js?spec="));
    assert_ne!(compiler.hooks[0].id, manual.hooks[0].id);
    assert!(manual.hooks[0].code.contains("useMemo"));
    assert!(!compiler.hooks[0].code.contains("useMemo"));
    assert!(!compiler.hooks[0].code.contains("const [["));
}

#[test]
fn imports_a_shared_hook_module_for_a_raw_tabs_call_site() {
    let output = run_shared(TABS_APP);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert!(output.changed());
    assert_valid_module(&output.code);
    assert_eq!(output.hooks.len(), 1);
    let hook = &output.hooks[0];
    assert!(
        hook.id
            .starts_with(&format!("{HOOK_MODULE_PREFIX}tabs.js?spec="))
    );
    assert!(output.code.contains(&format!(
        "import {{ useTabsMachine }} from \"{}\";",
        hook.id
    )));
    assert!(!output.code.contains("function useTabsMachine("));
    insta::assert_snapshot!(output.code);
}

#[test]
fn emits_the_shared_tabs_hook_as_a_module_with_a_source_map() {
    let output = run_shared(TABS_APP);
    let hook = &output.hooks[0];
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &hook.code, SourceType::mjs()).parse();
    assert!(parsed.diagnostics.is_empty(), "{:?}", parsed.diagnostics);
    assert!(hook.code.contains("export function useTabsMachine("));
    assert!(!hook.code.contains("from \"@zag-js/"));
    let map = SourceMap::from_json_string(&hook.map).unwrap();
    assert_eq!(map.get_sources().count(), 1);
    assert!(
        map.get_sources()
            .next()
            .unwrap()
            .ends_with("zag:hook/tabs.js")
    );
    let (line, column) = position(&hook.code, "export function useTabsMachine(");
    let lookup = map.generate_lookup_table();
    let token = map.lookup_token(&lookup, line, column).unwrap();
    let original = map.get_source_content(0).unwrap();
    let (original_line, original_column) = position(original, "export function useTabsMachine(");
    assert_eq!(
        (token.get_src_line(), token.get_src_col()),
        (original_line, original_column)
    );
    insta::assert_snapshot!(normalize_paths(&hook.code));
}

#[test]
fn shares_one_hook_module_per_machine_version_and_service_exposure() {
    let tabs = run_shared(TABS_APP);
    let other = run_shared_at(TABS_APP, &package_root().join("Other.tsx"));
    assert_eq!(tabs.hooks[0].id, other.hooks[0].id);
    assert_eq!(tabs.hooks[0].code, other.hooks[0].code);

    let (path, source) = ark_module("tabs/use-tabs.js");
    let ark = run_shared_at(&source, &path);
    assert_eq!(messages(&ark), [ARK_USE_TABS_ESCAPE]);
    assert_valid_module(&ark.code);
    assert_eq!(ark.hooks.len(), 1);
    assert_eq!(ark.hooks[0].id, tabs.hooks[0].id);

    let menus = run_shared(NESTED_MENUS_APP);
    assert_eq!(messages(&menus), [NESTED_MENUS_ESCAPE]);
    assert_valid_module(&menus.code);
    assert_eq!(menus.hooks.len(), 1);
    assert!(menus.hooks[0].code.contains("}, machineService];"));
    assert!(menus.code.contains(
        "const [subServiceApi, subService] = useMenuMachine({ id: \"sub\" }, normalizeProps);"
    ));
    let plain = NESTED_MENUS_APP
        .split("export function Plain")
        .nth(1)
        .map(|plain| format!("import * as menu from \"@zag-js/menu\";\nimport {{ normalizeProps, useMachine }} from \"@zag-js/react\";\n\nexport function Plain{plain}"))
        .unwrap();
    let plain = run_shared(&plain);
    assert_eq!(plain.hooks.len(), 1);
    assert!(!plain.hooks[0].code.contains("machineService]"));
    assert_ne!(plain.hooks[0].id, menus.hooks[0].id);
}

#[test]
fn renames_the_shared_hook_import_when_the_module_takes_its_name() {
    let source = TABS_APP.replace(
        "export function Tabs(",
        "const useTabsMachine = () => null;\n\nexport function Tabs(",
    );
    let output = run_shared(&source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert_valid_module(&output.code);
    assert!(output.code.contains(&format!(
        "import {{ useTabsMachine as useTabsMachine2 }} from \"{}\";",
        output.hooks[0].id
    )));
    assert!(output.code.contains("const service = useTabsMachine2("));
}

#[test]
fn imports_shared_hook_modules_for_several_machines() {
    let source = r#"import * as tabs from "@zag-js/tabs";
import * as popover from "@zag-js/popover";
import { normalizeProps, useMachine } from "@zag-js/react";

export function A() {
  const service = useMachine(tabs.machine, { id: "a" });
  const api = tabs.connect(service, normalizeProps);
  const popoverService = useMachine(popover.machine, { id: "b" });
  const popoverApi = popover.connect(popoverService, normalizeProps);
  return <div {...api.getRootProps()} {...popoverApi.getTriggerProps()} />;
}

export function B() {
  const service = useMachine(tabs.machine, { id: "c" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()} />;
}
"#;
    let output = run_shared(source);
    assert!(output.diagnostics.is_empty(), "{:?}", messages(&output));
    assert_valid_module(&output.code);
    let ids: Vec<&str> = output.hooks.iter().map(|hook| hook.id.as_str()).collect();
    assert_eq!(ids.len(), 2);
    assert!(ids[0].starts_with("zag:hook/tabs.js?spec="));
    assert!(ids[1].starts_with("zag:hook/popover.js?spec="));
    assert_eq!(output.code.matches("useTabsMachine(").count(), 2);
    assert_eq!(output.code.matches("from \"zag:hook/").count(), 2);
}

#[test]
fn imports_a_shared_hook_module_for_ark_kit_define_primitive() {
    let path = ark_caliper_path();
    let source = std::fs::read_to_string(&path).unwrap();
    let output = run_shared_at(&source, &path);
    assert_eq!(messages(&output), Vec::<String>::new());
    assert_valid_module(&output.code);
    assert_eq!(output.hooks.len(), 1);
    assert!(
        output.hooks[0]
            .id
            .starts_with("zag:hook/zag-caliper.js?spec=")
    );
    assert!(
        output
            .code
            .contains("useCompiledMachine: useZagCaliperMachine")
    );
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &output.hooks[0].code, SourceType::mjs()).parse();
    assert!(parsed.diagnostics.is_empty(), "{:?}", parsed.diagnostics);
}
