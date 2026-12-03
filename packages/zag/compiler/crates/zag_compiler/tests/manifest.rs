use std::fs;
use std::path::{Path, PathBuf};

use zag_compiler::{
    Imported, MachineLoader, ManifestEntry, ModuleManifest, ModuleManifests, Origin,
    TransformOptions, default_module_manifest_provider, transform_with, transform_with_options,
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
            args_from: Vec::new(),
            pass_through: vec!["asChild".into()],
            known_incompatible: None,
        })
    );
    let written = serde_json::to_value(module).unwrap();
    let read: serde_json::Value = serde_json::from_str(TABS_MANIFEST).unwrap();
    assert_eq!(written, read["@ark-ui/react"]);
    assert_eq!(
        manifests.module("@ark-ui/react/tabs", &version),
        default_module_manifest_provider("@ark-ui/react/tabs", &version)
    );
    assert!(ModuleManifests::from_json("{}").unwrap().is_empty());
}

const ARK_MACHINES: [&str; 11] = [
    "accordion",
    "checkbox",
    "combobox",
    "dialog",
    "menu",
    "popover",
    "select",
    "switch",
    "tabs",
    "toggle-group",
    "tooltip",
];

fn pascal(name: &str) -> String {
    name.split('-')
        .map(|word| word[..1].to_uppercase() + &word[1..])
        .collect()
}

fn properties(manifest: &ModuleManifest) -> &indexmap::IndexMap<String, ModuleManifest> {
    match manifest {
        ModuleManifest::Object { properties } => properties,
        other => panic!("not an object: {other:?}"),
    }
}

#[test]
fn ships_ark_ui_react_manifests_for_every_in_scope_machine() {
    let version = ark_version();
    let defaults = ModuleManifests::default();
    let all = default_module_manifest_provider("@ark-ui/react", &version).unwrap();
    assert!(defaults.handles("@ark-ui/react"));
    for component in ARK_MACHINES {
        let module = format!("@ark-ui/react/{component}");
        let name = pascal(component);
        let machine = format!("@zag-js/{component}");
        let manifest = default_module_manifest_provider(&module, &version)
            .unwrap_or_else(|| panic!("{module}"));
        assert!(defaults.handles(&module), "{module}");
        ModuleManifests::new([(module.clone(), manifest.clone())].into_iter().collect()).unwrap();
        let namespace = manifest.property(&name).unwrap();
        assert_eq!(all.property(&name), Some(namespace), "{module}");
        assert_eq!(
            namespace.property("Root"),
            Some(&ModuleManifest::Root {
                machine: machine.clone(),
                context_hook: format!("use{name}Context"),
                known_incompatible: (component == "menu").then(|| {
                    "connects nested menus through useMenuContext and useMenuMachineContext".into()
                }),
            }),
            "{module}"
        );
        assert_eq!(
            manifest.property(&format!("use{name}Context")),
            Some(&ModuleManifest::Hook { machine }),
            "{module}"
        );
        for (key, entry) in properties(manifest) {
            assert_eq!(all.property(key), Some(entry), "{module} {key}");
        }
    }
    assert_eq!(
        properties(all).len(),
        ARK_MACHINES
            .iter()
            .map(|component| {
                properties(
                    default_module_manifest_provider(
                        &format!("@ark-ui/react/{component}"),
                        &version,
                    )
                    .unwrap(),
                )
                .len()
            })
            .sum::<usize>()
    );
    for module in [
        "@ark-ui/react/factory",
        "@ark-ui/react/collapsible",
        "@ark-ui/react-x",
        "@ark-ui/reactx",
    ] {
        assert!(!defaults.handles(module), "{module}");
        assert_eq!(
            default_module_manifest_provider(module, &version),
            None,
            "{module}"
        );
    }
    assert_eq!(
        default_module_manifest_provider("@ark-ui/react", "5.0.0"),
        None
    );
    assert_eq!(
        default_module_manifest_provider("@ark-ui/react/tabs", "6.0.0"),
        None
    );
}

fn region(path: &Path) -> String {
    let source = fs::read_to_string(path).unwrap();
    let start = source.find("//#region").unwrap();
    let end = source.find("//#endregion").unwrap();
    source[start..end].to_string()
}

fn split_args(source: &str) -> Vec<String> {
    let Some(start) = source.find("Props(props, [") else {
        return Vec::new();
    };
    let list = &source[start + "Props(props, [".len()..];
    list[..list.find(']').unwrap()]
        .split(',')
        .map(|arg| arg.trim().trim_matches('"').to_string())
        .filter(|arg| !arg.is_empty())
        .collect()
}

#[test]
fn shipped_ark_manifests_match_the_installed_ark_parts() {
    let version = ark_version();
    let root = package_root();
    let loader = MachineLoader::new();
    let boundary =
        |specifier: &str| !specifier.starts_with("@ark-ui/react") && !specifier.starts_with('.');
    let exports = loader.export_map(&boundary);
    for component in ARK_MACHINES {
        let module = format!("@ark-ui/react/{component}");
        let name = pascal(component);
        let manifest = default_module_manifest_provider(&module, &version).unwrap();
        let namespace = exports
            .import(&root, &module, &Imported::Name(name.clone()))
            .unwrap_or_else(|| panic!("{module} {name}"));
        for (key, entry) in properties(manifest.property(&name).unwrap()) {
            let at = format!("{module} {name}.{key}");
            let Some(Origin::Local { path, .. }) = exports.member(&namespace, key) else {
                panic!("{at} is not a local export");
            };
            let source = region(&path);
            match entry {
                ModuleManifest::Root { context_hook, .. } => {
                    assert!(source.contains(&format!("use{name}(")), "{at}");
                    let provider = context_hook
                        .trim_start_matches("use")
                        .replace("Context", "Provider");
                    assert!(source.contains(&format!("jsx({provider}")), "{at}");
                }
                ModuleManifest::Part {
                    context_hook,
                    prop_getter,
                    getter_args,
                    args_from,
                    known_incompatible,
                    ..
                } => {
                    let reads = source.contains(&format!("{context_hook}()"));
                    let spreads = source.contains(&format!(".{prop_getter}("));
                    assert!(reads && spreads || known_incompatible.is_some(), "{at}");
                    let mut expected = split_args(&source);
                    let mut actual = getter_args.clone();
                    expected.sort();
                    actual.sort();
                    assert_eq!(actual, expected, "{at}");
                    assert_eq!(
                        !args_from.is_empty(),
                        source.contains("ItemPropsContext()"),
                        "{at}"
                    );
                }
                ModuleManifest::ContextConsumer { context_hook } => {
                    assert!(source.contains(&format!("{context_hook}()")), "{at}");
                }
                other => panic!("{at}: {other:?}"),
            }
        }
        for (key, entry) in properties(manifest) {
            if let ModuleManifest::Hook { .. } = entry {
                assert!(
                    matches!(
                        exports.import(&root, &module, &Imported::Name(key.clone())),
                        Some(Origin::Local { .. })
                    ),
                    "{module} {key}"
                );
            }
        }
    }
}

#[test]
fn resolves_ark_parts_through_the_shipped_manifests() {
    let manifests = ModuleManifests::default();
    let root = fixture(
        "defaults",
        &[(
            "ui.ts",
            "export { Accordion } from \"@ark-ui/react/accordion\";\n",
        )],
    );
    let trigger = resolve(
        &manifests,
        &root,
        "@ark-ui/react",
        Imported::Name("Tabs".into()),
        &["Trigger"],
    )
    .unwrap();
    assert_eq!(trigger.module, "@ark-ui/react");
    assert_eq!(trigger.version, ark_version());
    assert_eq!(trigger.machine.as_deref(), Some("@zag-js/tabs"));
    assert_eq!(
        trigger.entry,
        ModuleManifest::Part {
            context_hook: "useTabsContext".into(),
            prop_getter: "getTriggerProps".into(),
            getter_args: vec!["disabled".into(), "value".into()],
            args_from: Vec::new(),
            pass_through: Vec::new(),
            known_incompatible: None,
        }
    );
    let flat = resolve(
        &manifests,
        &root,
        "@ark-ui/react/tabs",
        Imported::Name("TabTrigger".into()),
        &[],
    )
    .unwrap();
    assert_eq!(flat.entry, trigger.entry);
    assert_eq!(flat.module, "@ark-ui/react/tabs");
    let indicator = resolve(
        &manifests,
        &root,
        "./ui",
        Imported::Name("Accordion".into()),
        &["ItemIndicator"],
    )
    .unwrap();
    assert_eq!(indicator.machine.as_deref(), Some("@zag-js/accordion"));
    assert!(matches!(
        &indicator.entry,
        ModuleManifest::Part { args_from, known_incompatible: None, .. } if args_from == &["Item"]
    ));
    let item_text = resolve(
        &manifests,
        &root,
        "@ark-ui/react",
        Imported::Namespace,
        &["Menu", "ItemText"],
    )
    .unwrap();
    assert!(matches!(
        &item_text.entry,
        ModuleManifest::Part { args_from, .. }
            if args_from == &["CheckboxItem", "Item", "RadioItem", "TriggerItem"]
    ));
    let item_context = resolve(
        &manifests,
        &root,
        "@ark-ui/react",
        Imported::Name("Select".into()),
        &["ItemContext"],
    )
    .unwrap();
    assert_eq!(
        item_context.entry,
        ModuleManifest::ContextConsumer {
            context_hook: "useSelectItemContext".into()
        }
    );
    assert_eq!(item_context.machine.as_deref(), Some("@zag-js/select"));
    for (specifier, imported, members) in [
        ("@ark-ui/react", "Tabs", &["RootProvider"][..]),
        ("@ark-ui/react", "Select", &["Status"][..]),
        ("@ark-ui/react", "Collapsible", &["Root"][..]),
        ("@ark-ui/react", "useTabs", &[][..]),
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
            "{imported}.{members:?}"
        );
    }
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
    assert_eq!(
        error(
            r#"{ "x": { "kind": "object", "properties": { "Accordion": { "kind": "object", "properties": {
                "Root": { "kind": "root", "machine": "@zag-js/accordion", "contextHook": "useAccordionContext" },
                "ItemText": { "kind": "part", "contextHook": "useAccordionContext", "propGetter": "getItemTextProps", "argsFrom": ["Item"] }
            } }, "useAccordionContext": { "kind": "hook", "machine": "@zag-js/accordion" } } } }"#
        ),
        "moduleManifestProvider[\"x\"]: Accordion.ItemText takes its getter arguments from Item, which is not a { kind: \"part\" } next to it"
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
            args_from: Vec::new(),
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
