use std::fs;
use std::path::{Path, PathBuf};

use zag_compiler::{
    Imported, MachineLoader, ManifestEntry, ModuleManifest, ModuleManifests, TransformOptions,
    default_module_manifest_provider, transform_with, transform_with_options,
};

const TABS_MANIFEST: &str = r#"{
  "@ark-ui/react": {
    "kind": "object",
    "properties": {
      "Tabs": {
        "kind": "object",
        "properties": {
          "Root": { "kind": "root", "machine": "@zag-js/tabs", "contextHook": "useTabsContext" },
          "Trigger": {
            "kind": "part",
            "contextHook": "useTabsContext",
            "propGetter": "getTriggerProps",
            "getterArgs": ["value", "disabled"],
            "passThrough": ["asChild"]
          },
          "Indicator": {
            "kind": "part",
            "contextHook": "useTabsContext",
            "propGetter": "getIndicatorProps",
            "knownIncompatible": "reads layout through a CSS variable"
          },
          "Context": { "kind": "contextConsumer", "contextHook": "useTabsContext" }
        }
      },
      "useTabsContext": { "kind": "hook", "machine": "@zag-js/tabs" }
    }
  }
}"#;

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
}

fn ark_version() -> String {
    let json =
        fs::read_to_string(package_root().join("node_modules/@ark-ui/react/package.json")).unwrap();
    let value: serde_json::Value = serde_json::from_str(&json).unwrap();
    value["version"].as_str().unwrap().to_string()
}

fn fixture(name: &str, files: &[(&str, &str)]) -> PathBuf {
    let root = Path::new(env!("CARGO_TARGET_TMPDIR"))
        .join(format!("manifest-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&root);
    for (file, source) in files {
        let path = root.join(file);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, source).unwrap();
    }
    fs::create_dir_all(&root).unwrap();
    root.canonicalize().unwrap()
}

fn resolve(
    manifests: &ModuleManifests,
    from_dir: &Path,
    specifier: &str,
    imported: Imported,
    members: &[&str],
) -> Option<ManifestEntry> {
    let loader = MachineLoader::new();
    let boundary = |specifier: &str| manifests.handles(specifier);
    let exports = loader.export_map(&boundary);
    manifests.resolve(&loader, &exports, from_dir, specifier, &imported, members)
}

fn error(json: &str) -> String {
    ModuleManifests::from_json(json).unwrap_err().to_string()
}

#[test]
fn parses_kind_tagged_camel_case_entries_and_writes_them_back() {
    let manifests = ModuleManifests::from_json(TABS_MANIFEST).unwrap();
    let version = ark_version();
    let module = manifests.module("@ark-ui/react", &version).unwrap();
    assert_eq!(
        module.property("Tabs").unwrap().property("Trigger"),
        Some(&ModuleManifest::Part {
            context_hook: "useTabsContext".into(),
            prop_getter: "getTriggerProps".into(),
            getter_args: vec!["value".into(), "disabled".into()],
            pass_through: vec!["asChild".into()],
            known_incompatible: None,
        })
    );
    let written = serde_json::to_value(module.as_ref()).unwrap();
    let read: serde_json::Value = serde_json::from_str(TABS_MANIFEST).unwrap();
    assert_eq!(written, read["@ark-ui/react"]);
    assert!(manifests.module("@ark-ui/react/tabs", &version).is_none());
    assert!(ModuleManifests::from_json("{}").unwrap().is_empty());
}

#[test]
fn ships_no_default_manifests_yet() {
    assert_eq!(
        default_module_manifest_provider("@ark-ui/react", &ark_version()),
        None
    );
    assert!(!ModuleManifests::default().handles("@ark-ui/react"));
}

#[test]
fn rejects_malformed_manifests() {
    assert!(error(r#"{ "x": { "kind": "widget" } }"#).contains("unknown variant `widget`"));
    assert!(
        error(r#"{ "x": { "kind": "object", "properties": {}, "extra": 1 } }"#)
            .contains("unknown field `extra`")
    );
    assert!(
        error(r#"{ "x": { "kind": "hook", "machine_name": "@zag-js/tabs" } }"#)
            .contains("unknown field `machine_name`")
    );
    assert_eq!(
        error(r#"{ "x": { "kind": "hook", "machine": "@zag-js/tabs" } }"#),
        "moduleManifestProvider[\"x\"]: a module manifest must be { kind: \"object\" }"
    );
    assert_eq!(
        error(
            r#"{ "x": { "kind": "object", "properties": { "Tabs": { "kind": "object", "properties": {
                "Trigger": { "kind": "part", "contextHook": "useTabsContext", "propGetter": "getTriggerProps" }
            } } } } }"#
        ),
        "moduleManifestProvider[\"x\"]: Tabs.Trigger reads context hook useTabsContext, which no { kind: \"hook\" } entry declares"
    );
    assert_eq!(
        error(
            r#"{ "x": { "kind": "object", "properties": {
                "Root": { "kind": "root", "machine": "@zag-js/menu", "contextHook": "useTabsContext" },
                "useTabsContext": { "kind": "hook", "machine": "@zag-js/tabs" }
            } } }"#
        ),
        "moduleManifestProvider[\"x\"]: Root runs @zag-js/menu, but its context hook useTabsContext carries @zag-js/tabs"
    );
    assert_eq!(
        error(
            r#"{ "x": { "kind": "object", "properties": {
                "Trigger": { "kind": "part", "contextHook": "useTabsContext", "propGetter": "" },
                "useTabsContext": { "kind": "hook", "machine": "@zag-js/tabs" }
            } } }"#
        ),
        "moduleManifestProvider[\"x\"]: Trigger has an empty propGetter"
    );
}

#[test]
fn resolves_parts_imported_directly_and_through_barrels() {
    let manifests = ModuleManifests::from_json(TABS_MANIFEST).unwrap();
    let version = ark_version();
    let root = fixture(
        "barrels",
        &[
            ("ui/index.ts", "export * from \"./tabs\";\n"),
            (
                "ui/tabs.ts",
                "export { Tabs as UiTabs, useTabsContext } from \"@ark-ui/react\";\n",
            ),
            ("ui/all.ts", "export * as ark from \"@ark-ui/react\";\n"),
        ],
    );
    let trigger = ManifestEntry {
        module: "@ark-ui/react".into(),
        version: version.clone(),
        path: vec!["Tabs".into(), "Trigger".into()],
        entry: ModuleManifest::Part {
            context_hook: "useTabsContext".into(),
            prop_getter: "getTriggerProps".into(),
            getter_args: vec!["value".into(), "disabled".into()],
            pass_through: vec!["asChild".into()],
            known_incompatible: None,
        },
        machine: Some("@zag-js/tabs".into()),
    };
    let direct = resolve(
        &manifests,
        &root,
        "@ark-ui/react",
        Imported::Name("Tabs".into()),
        &["Trigger"],
    );
    assert_eq!(direct.as_ref(), Some(&trigger));
    let barrel = resolve(
        &manifests,
        &root,
        "./ui",
        Imported::Name("UiTabs".into()),
        &["Trigger"],
    );
    assert_eq!(barrel.as_ref(), Some(&trigger));
    let namespace = resolve(
        &manifests,
        &root,
        "./ui/all",
        Imported::Name("ark".into()),
        &["Tabs", "Trigger"],
    );
    assert_eq!(namespace.as_ref(), Some(&trigger));
    let star = resolve(
        &manifests,
        &root,
        "@ark-ui/react",
        Imported::Namespace,
        &["Tabs", "Trigger"],
    );
    assert_eq!(star.as_ref(), Some(&trigger));

    let root_part = resolve(
        &manifests,
        &root,
        "./ui",
        Imported::Name("UiTabs".into()),
        &["Root"],
    )
    .unwrap();
    assert_eq!(root_part.machine.as_deref(), Some("@zag-js/tabs"));
    let indicator = resolve(
        &manifests,
        &root,
        "./ui",
        Imported::Name("UiTabs".into()),
        &["Indicator"],
    )
    .unwrap();
    assert_eq!(
        indicator.entry.known_incompatible(),
        Some("reads layout through a CSS variable")
    );
    let consumer = resolve(
        &manifests,
        &root,
        "@ark-ui/react",
        Imported::Name("Tabs".into()),
        &["Context"],
    )
    .unwrap();
    assert_eq!(
        consumer.entry,
        ModuleManifest::ContextConsumer {
            context_hook: "useTabsContext".into()
        }
    );
    assert_eq!(consumer.machine.as_deref(), Some("@zag-js/tabs"));
    let hook = resolve(
        &manifests,
        &root,
        "./ui",
        Imported::Name("useTabsContext".into()),
        &[],
    )
    .unwrap();
    assert_eq!(hook.path, ["useTabsContext"]);
    assert_eq!(hook.machine.as_deref(), Some("@zag-js/tabs"));
}

#[test]
fn leaves_modules_and_members_without_an_entry_unresolved() {
    let manifests = ModuleManifests::from_json(TABS_MANIFEST).unwrap();
    let root = fixture(
        "missing",
        &[("local.ts", "export const Tabs = { Trigger: () => null };\n")],
    );
    for (specifier, imported, members) in [
        ("@ark-ui/react", "Tabs", &["Missing"][..]),
        ("@ark-ui/react", "Accordion", &["Item"][..]),
        ("@ark-ui/react", "Tabs", &["Trigger", "Deeper"][..]),
        ("@ark-ui/react/tabs", "Tabs", &["Trigger"][..]),
        ("./local", "Tabs", &["Trigger"][..]),
        ("./nowhere", "Tabs", &["Trigger"][..]),
    ] {
        assert_eq!(
            resolve(
                &manifests,
                &root,
                specifier,
                Imported::Name(imported.into()),
                members
            ),
            None,
            "{specifier} {imported}.{members:?}"
        );
    }
    assert_eq!(
        resolve(
            &ModuleManifests::default(),
            &root,
            "@ark-ui/react",
            Imported::Name("Tabs".into()),
            &["Trigger"]
        ),
        None
    );
}

const RAW_TABS: &str = r#"import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";
import { Tabs } from "@ark-ui/react";

export function App() {
  const service = useMachine(tabs.machine, { id: "tabs", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return (
    <div {...api.getRootProps()}>
      <button {...api.getTriggerProps({ value: "a" })}>A</button>
      <Tabs.Root><Tabs.Trigger value="a">A</Tabs.Trigger></Tabs.Root>
    </div>
  );
}
"#;

#[test]
fn a_manifest_does_not_change_phase_1_output() {
    let loader = MachineLoader::new();
    let options = TransformOptions {
        module_manifest_provider: ModuleManifests::from_json(TABS_MANIFEST).unwrap(),
    };
    let root = package_root();
    let app = root.join("App.tsx");
    let with = transform_with_options(&loader, &options, RAW_TABS, &app);
    let without = transform_with(&loader, RAW_TABS, &app);
    assert!(with.changed());
    assert_eq!(with, without);
    let use_tabs = root.join("node_modules/@ark-ui/react/dist/components/tabs/use-tabs.js");
    let source = fs::read_to_string(&use_tabs).unwrap();
    let with = transform_with_options(&loader, &options, &source, &use_tabs);
    assert!(with.changed());
    assert_eq!(with, transform_with(&loader, &source, &use_tabs));
}
