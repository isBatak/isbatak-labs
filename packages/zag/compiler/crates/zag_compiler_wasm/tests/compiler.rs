use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use zag_compiler::{SourceFs, TransformOptions};
use zag_compiler_wasm::{Compiler, Options};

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

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .unwrap()
}

fn package_dir(from: &Path, name: &str) -> PathBuf {
    from.join("node_modules").join(name).canonicalize().unwrap()
}

fn collect_dist(dir: &Path, root: &Path, files: &mut BTreeMap<String, String>) {
    for entry in fs::read_dir(dir).unwrap() {
        let path = entry.unwrap().path();
        let name = path.file_name().unwrap().to_string_lossy();
        if path.is_dir() {
            collect_dist(&path, root, files);
        } else if !name.ends_with(".d.ts") && !name.ends_with(".d.mts") && !name.ends_with(".map") {
            let relative = path.strip_prefix(root).unwrap().to_string_lossy();
            files.insert(relative.into_owned(), fs::read_to_string(&path).unwrap());
        }
    }
}

fn virtual_node_modules(packages: &[&str]) -> BTreeMap<String, String> {
    let mut files = BTreeMap::new();
    let mut pending: Vec<(String, PathBuf)> = packages
        .iter()
        .map(|name| (name.to_string(), package_dir(&package_root(), name)))
        .collect();
    while let Some((name, dir)) = pending.pop() {
        let package_json = dir.join("package.json");
        let key = format!("/node_modules/{name}/package.json");
        if files.contains_key(&key) {
            continue;
        }
        let json = fs::read_to_string(&package_json).unwrap();
        let mut dist = BTreeMap::new();
        collect_dist(&dir.join("dist"), &dir, &mut dist);
        files.extend(
            dist.into_iter()
                .map(|(relative, source)| (format!("/node_modules/{name}/{relative}"), source)),
        );
        let store = dir.ancestors().nth(name.matches('/').count() + 1).unwrap();
        let dependencies = json
            .split("\"dependencies\"")
            .nth(1)
            .and_then(|rest| rest.split('}').next())
            .unwrap_or_default()
            .split('"')
            .filter(|part| part.starts_with("@zag-js/"))
            .map(str::to_string)
            .collect::<Vec<_>>();
        for dependency in dependencies {
            let dependency_dir = store.join(&dependency).canonicalize().unwrap();
            pending.push((dependency, dependency_dir));
        }
        files.insert(key, json);
    }
    files
}

fn store_paths_to_virtual(code: &str) -> String {
    let store = format!(
        "{}/node_modules/.pnpm/",
        package_root()
            .join("../../..")
            .canonicalize()
            .unwrap()
            .display()
    );
    let mut out = String::new();
    let mut rest = code;
    while let Some(index) = rest.find(&store) {
        out.push_str(&rest[..index]);
        let after = &rest[index + store.len()..];
        let end = after.find("/node_modules/").unwrap();
        out.push_str("/node_modules/");
        rest = &after[end + "/node_modules/".len()..];
    }
    out.push_str(rest);
    out
}

fn tabs_compiler() -> Compiler {
    Compiler::from_files(virtual_node_modules(&["@zag-js/tabs", "@zag-js/react"]))
}

#[test]
fn compiles_from_a_file_map_the_same_as_from_disk() {
    let compiler = tabs_compiler();
    let memory = compiler
        .run_transform(TABS_APP, "/src/App.tsx", &Options::default())
        .unwrap();
    assert!(memory.map.is_some(), "{:?}", memory.diagnostics);
    assert!(memory.code.contains("zag:hook/tabs.js?spec="));
    assert_eq!(memory.hooks.len(), 1);
    assert!(memory.dependencies.is_empty());

    let disk = zag_compiler::transform_with_options(
        &zag_compiler::MachineLoader::with_fs(SourceFs::Os),
        &TransformOptions::default(),
        TABS_APP,
        &package_root().join("App.tsx"),
    );
    assert_eq!(memory.code, disk.code);
    assert_eq!(memory.hooks[0].id, disk.hooks[0].id);
    assert_eq!(
        memory.hooks[0].code,
        store_paths_to_virtual(&disk.hooks[0].code)
    );
}

#[test]
fn dumps_every_pass_for_each_imported_machine() {
    let passes = tabs_compiler()
        .run_passes(TABS_APP, "/src/App.tsx", &Options::default())
        .unwrap();
    assert_eq!(passes.machines.len(), 1);
    let tabs = &passes.machines[0];
    assert_eq!(tabs.specifier, "@zag-js/tabs");
    assert_eq!(tabs.package.as_deref(), Some("@zag-js/tabs"));
    assert_eq!(tabs.version.as_deref(), Some("2.0.0-next.3"));
    assert!(
        tabs.machine_path
            .as_deref()
            .unwrap()
            .starts_with("/node_modules/@zag-js/tabs/dist/")
    );
    assert!(tabs.diagnostics.is_empty());
    let ir = tabs.ir.as_deref().unwrap();
    assert!(ir.contains("idle"), "{ir}");
    assert!(ir.contains("focused"), "{ir}");
    let statechart = tabs.statechart.as_ref().unwrap();
    assert_eq!(statechart.initial.as_deref(), Some("idle"));
    assert!(statechart.transitions.iter().any(|transition| {
        transition.source.as_deref() == Some("idle")
            && transition.event == "TAB_CLICK"
            && transition.target.as_deref() == Some("focused")
    }));
    let hook = tabs.hook.as_deref().unwrap();
    assert!(hook.contains("function useTabsMachine"), "{hook}");
    assert_eq!(passes.transform.hooks.len(), 1);
}

#[test]
fn reports_a_machine_missing_from_the_file_map() {
    let compiler = Compiler::from_files(BTreeMap::new());
    let passes = compiler
        .run_passes(TABS_APP, "/src/App.tsx", &Options::default())
        .unwrap();
    assert_eq!(passes.machines.len(), 1);
    assert!(passes.machines[0].ir.is_none());
    assert_eq!(passes.machines[0].diagnostics[0].code, "unresolved-machine");

    let options = Options {
        panic_threshold: Some("all".to_string()),
        ..Options::default()
    };
    let error = compiler
        .run_transform(TABS_APP, "/src/App.tsx", &options)
        .unwrap_err();
    assert!(error.starts_with("/src/App.tsx:6:"), "{error}");
    assert!(error.contains("[unresolved-machine]"), "{error}");
}

#[test]
fn rejects_an_unknown_panic_threshold() {
    let options = Options {
        panic_threshold: Some("sometimes".to_string()),
        ..Options::default()
    };
    assert!(
        tabs_compiler()
            .run_transform(TABS_APP, "/src/App.tsx", &options)
            .is_err()
    );
}
