use std::fmt;
use std::path::Path;
use std::sync::OnceLock;

use indexmap::IndexMap;
use serde::{Deserialize, Serialize};

use crate::cross_file::{ExportMap, Imported, Origin};
use crate::machine_loader::MachineLoader;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(
    tag = "kind",
    rename_all = "camelCase",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum ModuleManifest {
    Object {
        properties: IndexMap<String, ModuleManifest>,
    },
    Root {
        machine: String,
        context_hook: String,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        known_incompatible: Option<String>,
    },
    Part {
        context_hook: String,
        prop_getter: String,
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        getter_args: Vec<String>,
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        args_from: Vec<String>,
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        pass_through: Vec<String>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        known_incompatible: Option<String>,
    },
    Hook {
        machine: String,
        #[serde(default, skip_serializing_if = "is_false")]
        internal: bool,
    },
    ContextConsumer {
        context_hook: String,
    },
}

fn is_false(value: &bool) -> bool {
    !value
}

impl ModuleManifest {
    pub fn property(&self, key: &str) -> Option<&ModuleManifest> {
        match self {
            Self::Object { properties } => properties.get(key),
            _ => None,
        }
    }

    pub fn context_hook(&self) -> Option<&str> {
        match self {
            Self::Root { context_hook, .. }
            | Self::Part { context_hook, .. }
            | Self::ContextConsumer { context_hook } => Some(context_hook),
            Self::Object { .. } | Self::Hook { .. } => None,
        }
    }

    pub fn known_incompatible(&self) -> Option<&str> {
        match self {
            Self::Root {
                known_incompatible, ..
            }
            | Self::Part {
                known_incompatible, ..
            } => known_incompatible.as_deref(),
            _ => None,
        }
    }

    fn context_hooks(&self) -> IndexMap<&str, &str> {
        let mut hooks = IndexMap::new();
        self.walk(&mut |_, entry| {
            if let Self::Object { properties } = entry {
                for (name, property) in properties {
                    if let Self::Hook { machine, .. } = property {
                        hooks.insert(name.as_str(), machine.as_str());
                    }
                }
            }
        });
        hooks
    }

    fn walk<'m>(&'m self, visit: &mut dyn FnMut(&[&'m str], &'m ModuleManifest)) {
        fn go<'m>(
            entry: &'m ModuleManifest,
            path: &mut Vec<&'m str>,
            visit: &mut dyn FnMut(&[&'m str], &'m ModuleManifest),
        ) {
            visit(path, entry);
            if let ModuleManifest::Object { properties } = entry {
                for (name, property) in properties {
                    path.push(name);
                    go(property, path, visit);
                    path.pop();
                }
            }
        }
        go(self, &mut Vec::new(), visit);
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ManifestError {
    pub module: Option<String>,
    pub message: String,
}

impl fmt::Display for ManifestError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match &self.module {
            Some(module) => write!(f, "moduleManifestProvider[\"{module}\"]: {}", self.message),
            None => write!(f, "moduleManifestProvider: {}", self.message),
        }
    }
}

impl std::error::Error for ManifestError {}

const ARK_UI_REACT: &str = "@ark-ui/react";

struct ArkManifest {
    version: &'static str,
    json: &'static str,
    components: OnceLock<IndexMap<String, ModuleManifest>>,
    module: OnceLock<ModuleManifest>,
}

impl ArkManifest {
    const fn new(version: &'static str, json: &'static str) -> Self {
        Self {
            version,
            json,
            components: OnceLock::new(),
            module: OnceLock::new(),
        }
    }

    fn components(&self) -> &IndexMap<String, ModuleManifest> {
        self.components.get_or_init(|| {
            let components: IndexMap<String, ModuleManifest> = serde_json::from_str(self.json)
                .unwrap_or_else(|error| {
                    panic!("{ARK_UI_REACT}@{} manifest: {error}", self.version)
                });
            for (component, manifest) in &components {
                if let Err(error) = validate(&format!("{ARK_UI_REACT}/{component}"), manifest) {
                    panic!("{error}");
                }
            }
            components
        })
    }

    fn module(&self) -> &ModuleManifest {
        self.module.get_or_init(|| {
            let properties = self
                .components()
                .values()
                .flat_map(|component| match component {
                    ModuleManifest::Object { properties } => properties.clone(),
                    _ => IndexMap::new(),
                })
                .collect();
            ModuleManifest::Object { properties }
        })
    }
}

static ARK_UI_REACT_MANIFESTS: [ArkManifest; 1] = [ArkManifest::new(
    "6.0.0-next.0",
    include_str!("../manifests/ark-ui-react@6.0.0-next.0.json"),
)];

struct PackageManifest {
    version: &'static str,
    json: &'static str,
    modules: OnceLock<IndexMap<String, ModuleManifest>>,
}

impl PackageManifest {
    const fn new(version: &'static str, json: &'static str) -> Self {
        Self {
            version,
            json,
            modules: OnceLock::new(),
        }
    }

    fn modules(&self) -> &IndexMap<String, ModuleManifest> {
        self.modules.get_or_init(|| {
            let modules = ModuleManifests::from_json(self.json)
                .unwrap_or_else(|error| panic!("{error} (shipped manifest {})", self.version));
            modules.provider
        })
    }
}

static PACKAGE_MANIFESTS: [PackageManifest; 1] = [PackageManifest::new(
    "0.2.0",
    include_str!("../manifests/isbatak-ark-caliper@0.2.0.json"),
)];

pub fn default_module_manifest_provider(
    module_name: &str,
    version: &str,
) -> Option<&'static ModuleManifest> {
    if let Some(manifest) = PACKAGE_MANIFESTS
        .iter()
        .filter(|manifest| manifest.version == version)
        .find_map(|manifest| manifest.modules().get(module_name))
    {
        return Some(manifest);
    }
    let ark = ARK_UI_REACT_MANIFESTS
        .iter()
        .find(|manifest| manifest.version == version)?;
    if module_name == ARK_UI_REACT {
        return Some(ark.module());
    }
    let component = module_name.strip_prefix(ARK_UI_REACT)?.strip_prefix('/')?;
    ark.components().get(component)
}

pub fn has_default_module_manifest(module_name: &str) -> bool {
    if module_name == ARK_UI_REACT
        || PACKAGE_MANIFESTS
            .iter()
            .any(|manifest| manifest.modules().contains_key(module_name))
    {
        return true;
    }
    module_name
        .strip_prefix(ARK_UI_REACT)
        .and_then(|rest| rest.strip_prefix('/'))
        .is_some_and(|component| {
            ARK_UI_REACT_MANIFESTS
                .iter()
                .any(|manifest| manifest.components().contains_key(component))
        })
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct ModuleManifests {
    provider: IndexMap<String, ModuleManifest>,
}

impl ModuleManifests {
    pub fn new(provider: IndexMap<String, ModuleManifest>) -> Result<Self, ManifestError> {
        for (module, manifest) in &provider {
            validate(module, manifest)?;
        }
        Ok(Self { provider })
    }

    pub fn from_json(json: &str) -> Result<Self, ManifestError> {
        let provider = serde_json::from_str(json).map_err(|error| ManifestError {
            module: None,
            message: error.to_string(),
        })?;
        Self::new(provider)
    }

    pub fn is_empty(&self) -> bool {
        self.provider.is_empty()
    }

    pub fn handles(&self, module_name: &str) -> bool {
        self.provider.contains_key(module_name) || has_default_module_manifest(module_name)
    }

    pub fn mentioned_in(&self, source: &str) -> bool {
        source.contains(ARK_UI_REACT)
            || self
                .provider
                .keys()
                .any(|module| source.contains(module.as_str()))
            || PACKAGE_MANIFESTS.iter().any(|manifest| {
                manifest
                    .modules()
                    .keys()
                    .any(|module| source.contains(module.as_str()))
            })
    }

    pub fn module(&self, module_name: &str, version: &str) -> Option<&ModuleManifest> {
        if let Some(manifest) = self.provider.get(module_name) {
            return Some(manifest);
        }
        default_module_manifest_provider(module_name, version)
    }

    pub fn resolve(
        &self,
        loader: &MachineLoader,
        exports: &ExportMap<'_>,
        from_dir: &Path,
        specifier: &str,
        imported: &Imported,
        members: &[&str],
    ) -> Option<ManifestEntry> {
        let Origin::Package {
            specifier: module,
            dir,
            imported,
        } = exports.import(from_dir, specifier, imported)?
        else {
            return None;
        };
        if !self.handles(&module) {
            return None;
        }
        let version = loader.package_version(&dir, &module)?;
        let manifest = self.module(&module, &version)?;
        let mut path = Vec::new();
        let mut entry = manifest;
        if let Imported::Name(name) = &imported {
            entry = entry.property(name)?;
            path.push(name.clone());
        }
        for member in members {
            entry = entry.property(member)?;
            path.push((*member).to_string());
        }
        let machine = match entry {
            ModuleManifest::Hook { internal: true, .. } => return None,
            ModuleManifest::Root { machine, .. } | ModuleManifest::Hook { machine, .. } => {
                Some(machine.clone())
            }
            _ => entry
                .context_hook()
                .and_then(|hook| manifest.context_hooks().get(hook).map(|m| m.to_string())),
        };
        Some(ManifestEntry {
            entry: entry.clone(),
            module,
            version,
            path,
            machine,
        })
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ManifestEntry {
    pub module: String,
    pub version: String,
    pub path: Vec<String>,
    pub entry: ModuleManifest,
    pub machine: Option<String>,
}

fn validate(module: &str, manifest: &ModuleManifest) -> Result<(), ManifestError> {
    let error = |message: String| ManifestError {
        module: Some(module.to_string()),
        message,
    };
    if !matches!(manifest, ModuleManifest::Object { .. }) {
        return Err(error(
            "a module manifest must be { kind: \"object\" }".to_string(),
        ));
    }
    let hooks = manifest.context_hooks();
    let mut result = Ok(());
    manifest.walk(&mut |path, entry| {
        if result.is_err() {
            return;
        }
        let at = path.join(".");
        let Some(hook) = entry.context_hook() else {
            return;
        };
        let Some(hook_machine) = hooks.get(hook) else {
            result = Err(error(format!(
                "{at} reads context hook {hook}, which no {{ kind: \"hook\" }} entry declares"
            )));
            return;
        };
        if let ModuleManifest::Root { machine, .. } = entry
            && machine != hook_machine
        {
            result = Err(error(format!(
                "{at} runs {machine}, but its context hook {hook} carries {hook_machine}"
            )));
        }
        if let ModuleManifest::Part { prop_getter, .. } = entry
            && prop_getter.is_empty()
        {
            result = Err(error(format!("{at} has an empty propGetter")));
        }
    });
    result.clone()?;
    manifest.walk(&mut |path, entry| {
        if result.is_err() {
            return;
        }
        let ModuleManifest::Object { properties } = entry else {
            return;
        };
        for (name, property) in properties {
            let ModuleManifest::Part { args_from, .. } = property else {
                continue;
            };
            for from in args_from {
                if !matches!(properties.get(from), Some(ModuleManifest::Part { .. })) {
                    let at = path.iter().copied().chain([name.as_str()]).collect::<Vec<_>>().join(".");
                    result = Err(error(format!(
                        "{at} takes its getter arguments from {from}, which is not a {{ kind: \"part\" }} next to it"
                    )));
                    return;
                }
            }
        }
    });
    result
}
