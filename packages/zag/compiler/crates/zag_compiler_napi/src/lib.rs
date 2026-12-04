use std::path::Path;
use std::sync::{Arc, LazyLock, Mutex};

use napi::{Error, Result, Status};
use napi_derive::napi;
use zag_compiler::{Location, MachineLoader, ModuleManifests, PanicThreshold};

static LOADER: LazyLock<MachineLoader> = LazyLock::new(MachineLoader::new);
static MANIFESTS: Mutex<Option<(String, Arc<zag_compiler::TransformOptions>)>> = Mutex::new(None);

fn transform_options(
    manifest_json: Option<&str>,
) -> Result<Arc<zag_compiler::TransformOptions>, String> {
    let json = manifest_json.unwrap_or("{}");
    let mut cached = MANIFESTS
        .lock()
        .unwrap_or_else(|poisoned| poisoned.into_inner());
    if let Some((key, options)) = cached.as_ref()
        && key == json
    {
        return Ok(options.clone());
    }
    let module_manifest_provider = ModuleManifests::from_json(json)
        .map_err(|error| Error::new(Status::InvalidArg.as_ref().to_string(), error.to_string()))?;
    let options = Arc::new(zag_compiler::TransformOptions {
        module_manifest_provider,
        ..zag_compiler::TransformOptions::default()
    });
    *cached = Some((json.to_string(), options.clone()));
    Ok(options)
}

#[napi]
pub fn version() -> &'static str {
    zag_compiler::VERSION
}

#[napi(object)]
#[derive(Default)]
pub struct TransformOptions {
    #[napi(ts_type = "\"none\" | \"critical\" | \"all\"")]
    pub panic_threshold: Option<String>,
    pub module_manifest_provider_json: Option<String>,
}

#[napi(object)]
pub struct TransformResult {
    pub code: String,
    pub map: Option<String>,
    pub diagnostics: Vec<JsDiagnostic>,
    pub hooks: Vec<JsHookModule>,
    pub dependencies: Vec<String>,
}

#[napi(object, js_name = "HookModule")]
pub struct JsHookModule {
    pub id: String,
    pub name: String,
    pub code: String,
    pub map: String,
}

#[napi(object, js_name = "Diagnostic")]
pub struct JsDiagnostic {
    pub code: String,
    #[napi(ts_type = "\"info\" | \"warning\" | \"error\" | \"critical\"")]
    pub severity: String,
    pub message: String,
    pub start: u32,
    pub end: u32,
    pub line: u32,
    pub column: u32,
}

#[napi]
pub fn transform(
    code: String,
    id: String,
    options: Option<TransformOptions>,
) -> Result<TransformResult, String> {
    let options = options.unwrap_or_default();
    let threshold = match options.panic_threshold.as_deref() {
        None => PanicThreshold::default(),
        Some(value) => value.parse::<PanicThreshold>().map_err(|error| {
            Error::new(Status::InvalidArg.as_ref().to_string(), error.to_string())
        })?,
    };
    let transform_options = transform_options(options.module_manifest_provider_json.as_deref())?;
    let path = Path::new(id.split(['?', '#']).next().unwrap_or(&id));
    let output = zag_compiler::transform_with_options(&LOADER, &transform_options, &code, path);
    let diagnostics: Vec<JsDiagnostic> = output
        .diagnostics
        .iter()
        .map(|diagnostic| {
            let start = Location::of(&code, diagnostic.span.start);
            let end = Location::of(&code, diagnostic.span.end);
            JsDiagnostic {
                code: diagnostic.code.as_str().to_string(),
                severity: diagnostic.severity.as_str().to_string(),
                message: diagnostic.message.clone(),
                start: start.offset,
                end: end.offset,
                line: start.line,
                column: start.column,
            }
        })
        .collect();
    if let Some(index) = output
        .diagnostics
        .iter()
        .position(|diagnostic| threshold.panics_on(diagnostic))
    {
        let diagnostic = &diagnostics[index];
        return Err(Error::new(
            format!("zag-compiler/{}", diagnostic.code),
            format!(
                "{}:{}:{} {}[{}] {}",
                id,
                diagnostic.line,
                diagnostic.column + 1,
                diagnostic.severity,
                diagnostic.code,
                diagnostic.message
            ),
        ));
    }
    Ok(TransformResult {
        code: output.code,
        map: output.map,
        diagnostics,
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
    })
}
