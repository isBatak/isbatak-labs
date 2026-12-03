use std::fs;
use std::path::{Path, PathBuf};

use zag_compiler::{
    DiagnosticCode, ExportMap, Imported, MachineLoader, Origin, TransformOutput, transform,
};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
}

struct Fixture {
    root: PathBuf,
}

impl Fixture {
    fn new(name: &str) -> Self {
        let root = Path::new(env!("CARGO_TARGET_TMPDIR"))
            .join(format!("cross-file-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).unwrap();
        Self {
            root: root.canonicalize().unwrap(),
        }
    }

    fn file(&self, name: &str, source: &str) -> &Self {
        let path = self.root.join(name);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, source).unwrap();
        self
    }

    fn path(&self, name: &str) -> PathBuf {
        self.root.join(name)
    }

    fn transform(&self, source: &str) -> TransformOutput {
        transform(source, &self.path("App.tsx"))
    }
}

fn boundary(specifier: &str) -> bool {
    specifier.starts_with("@zag-js/")
}

fn with_map<T>(run: impl FnOnce(&ExportMap<'_>) -> T) -> T {
    let loader = MachineLoader::new();
    let boundary = boundary;
    let map = loader.export_map(&boundary);
    run(&map)
}

fn package(specifier: &str, dir: PathBuf, imported: Imported) -> Origin {
    Origin::Package {
        specifier: specifier.to_string(),
        dir,
        imported,
    }
}

fn local(path: PathBuf, name: &str) -> Origin {
    Origin::Local {
        path,
        local: name.to_string(),
    }
}

#[test]
fn follows_barrels_and_star_exports_to_the_package_import() {
    let fixture = Fixture::new("barrels");
    fixture
        .file("index.ts", "export * from \"./zag\";\nexport * from \"./a\";\n")
        .file(
            "zag/index.ts",
            "export { tabs as tabsModule, useLocal } from \"./tabs\";\n",
        )
        .file(
            "zag/tabs.ts",
            "import * as tabs from \"@zag-js/tabs\";\nimport { useMachine as use } from \"@zag-js/react\";\nexport { tabs, use };\nexport const useLocal = () => use;\n",
        )
        .file(
            "a.ts",
            "export * as popover from \"@zag-js/popover\";\nexport { connect as tabsConnect } from \"@zag-js/tabs\";\nexport type { Api } from \"@zag-js/tabs\";\n",
        );
    let index = fixture.path("index.ts");
    with_map(|map| {
        assert_eq!(
            map.export(&index, "tabsModule"),
            Some(package(
                "@zag-js/tabs",
                fixture.path("zag"),
                Imported::Namespace
            ))
        );
        assert_eq!(
            map.export(&index, "useLocal"),
            Some(local(fixture.path("zag/tabs.ts"), "useLocal"))
        );
        assert_eq!(
            map.export(&index, "popover"),
            Some(package(
                "@zag-js/popover",
                fixture.root.clone(),
                Imported::Namespace
            ))
        );
        assert_eq!(
            map.export(&index, "tabsConnect"),
            Some(package(
                "@zag-js/tabs",
                fixture.root.clone(),
                Imported::Name("connect".into())
            ))
        );
        assert_eq!(map.export(&index, "Api"), None);
        assert_eq!(map.export(&index, "missing"), None);
        assert_eq!(map.export(&index, "default"), None);
        let mut files = map.files();
        files.sort();
        assert_eq!(
            files,
            [
                fixture.path("a.ts"),
                fixture.path("index.ts"),
                fixture.path("zag/index.ts"),
                fixture.path("zag/tabs.ts"),
            ]
        );
    });
}

#[test]
fn resolves_members_of_namespaces() {
    let fixture = Fixture::new("namespaces");
    fixture
        .file("barrel.ts", "export * from \"@zag-js/tabs\";\nexport * from \"./extra\";\n")
        .file("extra.ts", "export const machine = 1;\n")
        .file(
            "bundled.js",
            "import { Inner } from \"./inner.js\";\nconst Local = 1;\nvar parts_exports = __exportAll({\n\tInner: () => Inner,\n\tLocal: () => { return Local; },\n\tget Getter() { return Local; },\n\tSkipped: () => Local + 1\n});\nexport { parts_exports as Parts };\n",
        )
        .file("inner.js", "export function Inner() {}\n");
    with_map(|map| {
        let barrel = map
            .import(&fixture.root, "./barrel", &Imported::Namespace)
            .unwrap();
        assert_eq!(barrel, Origin::Module(fixture.path("barrel.ts")));
        assert_eq!(
            map.member(&barrel, "machine"),
            Some(local(fixture.path("extra.ts"), "machine")),
            "a local star export wins over a package star export"
        );
        assert_eq!(
            map.member(&barrel, "connect"),
            Some(package(
                "@zag-js/tabs",
                fixture.root.clone(),
                Imported::Name("connect".into())
            ))
        );
        let parts = map.export(&fixture.path("bundled.js"), "Parts").unwrap();
        assert_eq!(parts, local(fixture.path("bundled.js"), "parts_exports"));
        assert_eq!(
            map.member(&parts, "Inner"),
            Some(local(fixture.path("inner.js"), "Inner"))
        );
        assert_eq!(
            map.member(&parts, "Local"),
            Some(local(fixture.path("bundled.js"), "Local"))
        );
        assert_eq!(
            map.member(&parts, "Getter"),
            Some(local(fixture.path("bundled.js"), "Local"))
        );
        assert_eq!(map.member(&parts, "Skipped"), None);
        let tabs = package("@zag-js/tabs", fixture.root.clone(), Imported::Namespace);
        assert_eq!(
            map.member(&tabs, "machine"),
            Some(package(
                "@zag-js/tabs",
                fixture.root.clone(),
                Imported::Name("machine".into())
            ))
        );
    });
}

#[test]
fn stops_on_cycles_and_unreadable_modules() {
    let fixture = Fixture::new("cycles");
    fixture
        .file(
            "a.ts",
            "export * from \"./b\";\nexport { x } from \"./c\";\n",
        )
        .file(
            "b.ts",
            "export * from \"./a\";\nexport * from \"./missing\";\n",
        )
        .file("c.ts", "export { x } from \"./c\";\n")
        .file("broken.ts", "export const = ;\n");
    with_map(|map| {
        assert_eq!(map.export(&fixture.path("a.ts"), "y"), None);
        assert_eq!(map.export(&fixture.path("a.ts"), "x"), None);
        assert_eq!(map.export(&fixture.path("broken.ts"), "x"), None);
        assert_eq!(
            map.import(&fixture.root, "./broken", &Imported::Namespace),
            None
        );
    });
}

#[test]
fn resolves_ark_parts_through_the_published_barrels() {
    let root = package_root();
    with_map(|map| {
        let tabs = map
            .import(&root, "@ark-ui/react", &Imported::Name("Tabs".into()))
            .unwrap();
        let Origin::Local { path, local: name } = &tabs else {
            panic!("{tabs:?}");
        };
        assert!(path.ends_with("components/tabs/tabs.js"), "{path:?}");
        assert_eq!(name, "tabs_exports");
        for (part, file, export) in [
            ("Root", "tabs-root.js", "TabsRoot"),
            ("List", "tab-list.js", "TabList"),
            ("Trigger", "tab-trigger.js", "TabTrigger"),
            ("Content", "tab-content.js", "TabContent"),
        ] {
            let Some(Origin::Local { path, local }) = map.member(&tabs, part) else {
                panic!("Tabs.{part}");
            };
            assert!(
                path.ends_with(format!("components/tabs/{file}")),
                "{path:?}"
            );
            assert_eq!(local, export);
        }
        let Some(Origin::Local { path, local }) = map.import(
            &root,
            "@ark-ui/react/tabs",
            &Imported::Name("useTabs".into()),
        ) else {
            panic!("useTabs");
        };
        assert!(path.ends_with("components/tabs/use-tabs.js"), "{path:?}");
        assert_eq!(local, "useTabs");
    });
}

const BARREL_APP: &str = r#"import * as tabs from "./zag/tabs";
import { normalizeProps, useMachine } from "./zag";

export function Tabs() {
  const service = useMachine(tabs.machine, { id: "tabs", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()}><button {...api.getTriggerProps({ value: "a" })}>A</button></div>;
}
"#;

const DIRECT_APP: &str = r#"import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Tabs() {
  const service = useMachine(tabs.machine, { id: "tabs", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()}><button {...api.getTriggerProps({ value: "a" })}>A</button></div>;
}
"#;

fn zag_barrels(fixture: &Fixture) {
    fixture
        .file(
            "zag/index.ts",
            "export * from \"./react\";\nexport * as popover from \"@zag-js/popover\";\n",
        )
        .file(
            "zag/react.ts",
            "export { normalizeProps, useMachine } from \"@zag-js/react\";\n",
        )
        .file(
            "zag/tabs.ts",
            "export * from \"@zag-js/tabs\";\nexport const extra = 1;\n",
        );
}

#[test]
fn compiles_call_sites_whose_imports_go_through_barrels() {
    let fixture = Fixture::new("call-sites");
    zag_barrels(&fixture);
    let direct = fixture.transform(DIRECT_APP);
    let output = fixture.transform(BARREL_APP);
    assert!(output.changed());
    assert!(output.diagnostics.is_empty(), "{:?}", output.diagnostics);
    assert_eq!(output.hooks, direct.hooks);
    assert_eq!(
        output.code.split_once("export function").unwrap().1,
        direct.code.split_once("export function").unwrap().1
    );
    assert_eq!(
        output.dependencies,
        [
            fixture.path("zag/index.ts"),
            fixture.path("zag/react.ts"),
            fixture.path("zag/tabs.ts"),
        ]
    );
    assert!(direct.dependencies.is_empty());
}

#[test]
fn compiles_named_machine_modules_from_barrels() {
    let fixture = Fixture::new("named");
    zag_barrels(&fixture);
    fixture.file(
        "machines.ts",
        "import * as tabsModule from \"@zag-js/tabs\";\nexport { tabsModule as tabs };\n",
    );
    let source = r#"import { normalizeProps, useMachine, popover } from "./zag";
import { tabs } from "./machines";

export function Both() {
  const tabsService = useMachine(tabs.machine, { id: "tabs" });
  const tabsApi = tabs.connect(tabsService, normalizeProps);
  const popoverService = useMachine(popover.machine, { id: "popover" });
  const popoverApi = popover.connect(popoverService, normalizeProps);
  return <div {...tabsApi.getRootProps()}><button {...popoverApi.getTriggerProps()} /></div>;
}
"#;
    let output = fixture.transform(source);
    assert!(output.diagnostics.is_empty(), "{:?}", output.diagnostics);
    let ids: Vec<&str> = output.hooks.iter().map(|hook| hook.id.as_str()).collect();
    assert_eq!(ids.len(), 2, "{ids:?}");
    assert!(ids.iter().any(|id| id.starts_with("zag:hook/tabs.js")));
    assert!(ids.iter().any(|id| id.starts_with("zag:hook/popover.js")));
    assert!(!output.code.contains("useMachine("));
    assert!(output.dependencies.contains(&fixture.path("machines.ts")));
}

#[test]
fn leaves_barrels_that_do_not_pair_machine_and_connect_alone() {
    let fixture = Fixture::new("mixed");
    zag_barrels(&fixture);
    fixture
        .file(
            "mixed.ts",
            "export { machine } from \"@zag-js/tabs\";\nexport { connect } from \"@zag-js/popover\";\n",
        )
        .file(
            "own.ts",
            "export { connect } from \"@zag-js/tabs\";\nexport const machine = {};\n",
        );
    for module in ["./mixed", "./own"] {
        let source = BARREL_APP.replace("./zag/tabs", module);
        let output = fixture.transform(&source);
        assert!(!output.changed(), "{module}");
        assert!(output.diagnostics.is_empty(), "{:?}", output.diagnostics);
        assert!(
            output
                .dependencies
                .contains(&fixture.path(&module[2..]).with_extension("ts"))
        );
    }
}

#[test]
fn respects_use_no_zag_through_barrels() {
    let fixture = Fixture::new("opt-out");
    zag_barrels(&fixture);
    let source = format!("\"use no zag\";\n{BARREL_APP}");
    let output = fixture.transform(&source);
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
