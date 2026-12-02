use std::path::Path;
use std::sync::LazyLock;

use napi::{Error, Result, Status};
use napi_derive::napi;
use zag_compiler::{HookStrategy, Location, MachineLoader, MemoMode, PanicThreshold};

static LOADER: LazyLock<MachineLoader> = LazyLock::new(MachineLoader::new);

#[napi]
pub fn version() -> &'static str {
    zag_compiler::VERSION
}

#[napi(object)]
#[derive(Default)]
pub struct TransformOptions {
    #[napi(ts_type = "\"none\" | \"critical\" | \"all\"")]
    pub panic_threshold: Option<String>,
    #[napi(ts_type = "\"call-site\" | \"shared\"")]
    pub hook_strategy: Option<String>,
    #[napi(ts_type = "\"manual\" | \"compiler\"")]
    pub memo: Option<String>,
}

#[napi(object)]
pub struct TransformResult {
    pub code: String,
    pub map: Option<String>,
    pub diagnostics: Vec<JsDiagnostic>,
    pub hooks: Vec<JsHookModule>,
    pub hook_functions: Vec<String>,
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
    let hook_strategy = match options.hook_strategy.as_deref() {
        None => HookStrategy::default(),
        Some(value) => value.parse::<HookStrategy>().map_err(|error| {
            Error::new(Status::InvalidArg.as_ref().to_string(), error.to_string())
        })?,
    };
    let memo = match options.memo.as_deref() {
        None => MemoMode::default(),
        Some(value) => value.parse::<MemoMode>().map_err(|error| {
            Error::new(Status::InvalidArg.as_ref().to_string(), error.to_string())
        })?,
    };
    let path = Path::new(id.split(['?', '#']).next().unwrap_or(&id));
    let output = zag_compiler::transform_with_options(
        &LOADER,
        &code,
        path,
        &zag_compiler::TransformOptions {
            hook_strategy,
            memo,
        },
    );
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
        hook_functions: output.hook_functions,
    })
}
