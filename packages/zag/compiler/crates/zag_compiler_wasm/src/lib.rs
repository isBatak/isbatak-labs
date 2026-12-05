use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;
use zag_compiler::{
    Diagnostic, Location, MachineLoader, MachinePasses, ModuleManifests, PanicThreshold, SourceFs,
    Statechart, TransformOptions, TransformOutput,
};

#[wasm_bindgen(typescript_custom_section)]
const TYPES: &str = r#"
export type Files = Record<string, string>

export interface Options {
  panicThreshold?: "none" | "critical" | "all"
  moduleManifestProviderJson?: string
}

export interface Diagnostic {
  code: string
  severity: "info" | "warning" | "error" | "critical"
  message: string
  start?: number
  end?: number
  line?: number
  column?: number
}

export interface HookModule {
  id: string
  name: string
  code: string
  map: string
}

export interface TransformResult {
  code: string
  map?: string
  diagnostics: Diagnostic[]
  hooks: HookModule[]
  dependencies: string[]
}

export interface MachinePasses {
  specifier: string
  package?: string
  version?: string
  machinePath?: string
  ir?: string
  statechart?: Statechart
  hook?: string
  diagnostics: Diagnostic[]
}

export interface Statechart {
  initial?: string
  entry?: string
  exit?: string
  effects: string[]
  states: ChartState[]
  transitions: ChartTransition[]
  bindables: ChartBindable[]
}

export interface ChartState {
  name: string
  parent?: string
  initial?: string
  tags: string[]
  entry?: string
  exit?: string
  effects: string[]
}

export interface ChartTransition {
  source?: string
  event: string
  target?: string
  guard?: string
  actions?: string
  reenter: boolean
}

export interface ChartBindable {
  key: string
  controlledBy?: string
  onChange: boolean
}

export interface Passes {
  machines: MachinePasses[]
  transform: TransformResult
}
"#;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(typescript_type = "Options")]
    pub type JsOptions;
}

#[derive(Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Options {
    pub panic_threshold: Option<String>,
    pub module_manifest_provider_json: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct JsDiagnostic {
    pub code: String,
    pub severity: String,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub start: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub end: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub line: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub column: Option<u32>,
}

impl JsDiagnostic {
    fn new(diagnostic: &Diagnostic, source: Option<&str>) -> Self {
        let locations = source.map(|source| {
            (
                Location::of(source, diagnostic.span.start),
                Location::of(source, diagnostic.span.end),
            )
        });
        Self {
            code: diagnostic.code.as_str().to_string(),
            severity: diagnostic.severity.as_str().to_string(),
            message: diagnostic.message.clone(),
            start: locations.as_ref().map(|(start, _)| start.offset),
            end: locations.as_ref().map(|(_, end)| end.offset),
            line: locations.as_ref().map(|(start, _)| start.line),
            column: locations.as_ref().map(|(start, _)| start.column),
        }
    }
}

#[derive(Debug, Serialize)]
pub struct JsHookModule {
    pub id: String,
    pub name: String,
    pub code: String,
    pub map: String,
}

#[derive(Debug, Serialize)]
pub struct TransformResult {
    pub code: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub map: Option<String>,
    pub diagnostics: Vec<JsDiagnostic>,
    pub hooks: Vec<JsHookModule>,
    pub dependencies: Vec<String>,
}

impl TransformResult {
    fn new(output: TransformOutput, source: &str) -> Self {
        Self {
            diagnostics: output
                .diagnostics
                .iter()
                .map(|diagnostic| JsDiagnostic::new(diagnostic, Some(source)))
                .collect(),
            code: output.code,
            map: output.map,
            hooks: output
                .hooks
                .into_iter()
                .map(|hook| JsHookModule {
                    id: hook.id,
                    name: hook.name,
                    code: hook.code,
                    map: hook.map,
                })
                .collect(),
            dependencies: output
                .dependencies
                .iter()
                .map(|path| path.to_string_lossy().into_owned())
                .collect(),
        }
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct JsMachinePasses {
    pub specifier: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub package: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub version: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub machine_path: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ir: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub statechart: Option<Statechart>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub hook: Option<String>,
    pub diagnostics: Vec<JsDiagnostic>,
}

impl From<MachinePasses> for JsMachinePasses {
    fn from(passes: MachinePasses) -> Self {
        Self {
            diagnostics: passes
                .diagnostics
                .iter()
                .map(|diagnostic| JsDiagnostic::new(diagnostic, None))
                .collect(),
            specifier: passes.specifier,
            package: passes.package,
            version: passes.version,
            machine_path: passes.machine_path,
            ir: passes.ir,
            statechart: passes.statechart,
            hook: passes.hook,
        }
    }
}

#[derive(Debug, Serialize)]
pub struct PassesResult {
    pub machines: Vec<JsMachinePasses>,
    pub transform: TransformResult,
}

#[wasm_bindgen]
pub fn version() -> String {
    zag_compiler::VERSION.to_string()
}

#[wasm_bindgen]
pub struct Compiler {
    loader: MachineLoader,
}

impl Compiler {
    pub fn from_files(files: BTreeMap<String, String>) -> Self {
        Self {
            loader: MachineLoader::with_fs(SourceFs::memory(
                files
                    .into_iter()
                    .map(|(path, source)| (PathBuf::from(path), source)),
            )),
        }
    }

    pub fn run_transform(
        &self,
        code: &str,
        id: &str,
        options: &Options,
    ) -> Result<TransformResult, String> {
        let threshold = match options.panic_threshold.as_deref() {
            None => PanicThreshold::default(),
            Some(value) => value
                .parse::<PanicThreshold>()
                .map_err(|error| error.to_string())?,
        };
        let transform_options = transform_options(options)?;
        let output = zag_compiler::transform_with_options(
            &self.loader,
            &transform_options,
            code,
            module_path(id),
        );
        if let Some(diagnostic) = threshold.first_panic(&output.diagnostics) {
            let location = Location::of(code, diagnostic.span.start);
            return Err(format!(
                "{}:{}:{} {}[{}] {}",
                id,
                location.line,
                location.column + 1,
                diagnostic.severity.as_str(),
                diagnostic.code.as_str(),
                diagnostic.message
            ));
        }
        Ok(TransformResult::new(output, code))
    }

    pub fn run_passes(
        &self,
        code: &str,
        id: &str,
        options: &Options,
    ) -> Result<PassesResult, String> {
        let transform_options = transform_options(options)?;
        let passes = zag_compiler::passes(&self.loader, &transform_options, code, module_path(id));
        Ok(PassesResult {
            machines: passes.machines.into_iter().map(Into::into).collect(),
            transform: TransformResult::new(passes.output, code),
        })
    }
}

#[wasm_bindgen]
impl Compiler {
    #[wasm_bindgen(constructor)]
    pub fn new(
        #[wasm_bindgen(unchecked_param_type = "Files")] files: JsValue,
    ) -> Result<Compiler, JsError> {
        let files: BTreeMap<String, String> = serde_wasm_bindgen::from_value(files)?;
        Ok(Self::from_files(files))
    }

    #[wasm_bindgen(unchecked_return_type = "TransformResult")]
    pub fn transform(
        &self,
        code: &str,
        id: &str,
        options: Option<JsOptions>,
    ) -> Result<JsValue, JsError> {
        let result = self
            .run_transform(code, id, &js_options(options)?)
            .map_err(|message| JsError::new(&message))?;
        Ok(serde_wasm_bindgen::to_value(&result)?)
    }

    #[wasm_bindgen(unchecked_return_type = "Passes")]
    pub fn passes(
        &self,
        code: &str,
        id: &str,
        options: Option<JsOptions>,
    ) -> Result<JsValue, JsError> {
        let result = self
            .run_passes(code, id, &js_options(options)?)
            .map_err(|message| JsError::new(&message))?;
        Ok(serde_wasm_bindgen::to_value(&result)?)
    }
}

fn js_options(options: Option<JsOptions>) -> Result<Options, JsError> {
    match options.map(JsValue::from) {
        Some(options) if !options.is_undefined() && !options.is_null() => {
            Ok(serde_wasm_bindgen::from_value(options)?)
        }
        _ => Ok(Options::default()),
    }
}

fn transform_options(options: &Options) -> Result<TransformOptions, String> {
    let module_manifest_provider = match options.module_manifest_provider_json.as_deref() {
        None => ModuleManifests::default(),
        Some(json) => ModuleManifests::from_json(json).map_err(|error| error.to_string())?,
    };
    Ok(TransformOptions {
        module_manifest_provider,
        ..TransformOptions::default()
    })
}

fn module_path(id: &str) -> &Path {
    Path::new(id.split(['?', '#']).next().unwrap_or(id))
}
