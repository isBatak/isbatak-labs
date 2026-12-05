pub mod codegen;
pub mod cross_file;
pub mod diagnostics;
pub mod directives;
pub mod ir;
pub mod machine_loader;
pub mod manifest;
pub mod passes;
pub mod source_fs;
mod source_reads;
pub mod transform;

pub use codegen::{
    ConnectInput, GeneratedHook, HookOptions, generate_hook, generate_hook_from_source,
    generate_hook_with, hook_name,
};
pub use cross_file::{ExportMap, Imported, Origin};
pub use diagnostics::{
    Diagnostic, DiagnosticCode, InvalidPanicThreshold, Location, PanicThreshold, Severity,
};
pub use directives::{
    USE_NO_ZAG, arrow_opts_out, function_opts_out, has_use_no_zag, module_opts_out,
};
pub use ir::{
    ActionsIr, BindableIr, ChartBindable, ChartState, ChartTransition, ChooseBranchIr, ChooseIr,
    CleanupIr, ContextIr, EffectIr, EventIr, FunctionIr, GuardIr, ImplementationsIr, InitialState,
    MachineIr, NamedFunctionIr, PropEntry, PropsIr, RefEntry, RefsIr, SendIr, StateIr, Statechart,
    TimerIr, TimerKind, TrackIr, TransitionIr, WatchEffectIr, WatchIr, build_machine_ir,
    build_machine_ir_from_source,
};
pub use machine_loader::{
    LoadedMachine, MachineLoader, SUPPORTED_CORE_VERSION, SourceModule, ZAG_CORE,
};

pub use manifest::{
    ManifestEntry, ManifestError, ModuleManifest, ModuleManifests, default_module_manifest_provider,
};
pub use passes::{MachinePasses, Passes, passes};
pub use source_fs::{MemoryFs, SourceFs, SourceResolver};
pub use transform::{
    DEFAULT_SPECIALISE_MIN_SAVING_PERCENT, HOOK_MODULE_PREFIX, HookModule, HookVariant, Literal,
    Spec, TransformOptions, TransformOutput, ZAG_REACT, hook_module_id, transform, transform_with,
    transform_with_options,
};

use oxc_allocator::Allocator;
use oxc_parser::Parser;
use oxc_span::SourceType;

pub const VERSION: &str = env!("CARGO_PKG_VERSION");

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ParseSummary {
    pub statements: usize,
    pub errors: Vec<String>,
}

pub fn parse_summary(source: &str, filename: &str) -> ParseSummary {
    let allocator = Allocator::default();
    let source_type = SourceType::from_path(filename).unwrap_or_default();
    let parsed = Parser::new(&allocator, source, source_type).parse();
    ParseSummary {
        statements: parsed.program.body.len(),
        errors: parsed.diagnostics.iter().map(ToString::to_string).collect(),
    }
}
