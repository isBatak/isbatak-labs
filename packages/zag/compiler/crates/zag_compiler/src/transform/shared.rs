use std::path::Path;

use oxc_allocator::Allocator;
use oxc_ast::ast::{Declaration, Statement};
use oxc_parser::Parser;
use oxc_semantic::Scoping;
use oxc_span::{SourceType, Span};

use super::HookModule;
use super::sourcemap::{self, Edit};
use crate::codegen::names::Names;
use crate::codegen::rewrite::js_string;
use crate::codegen::{GeneratedHook, HookOptions};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::machine_loader::{LoadedMachine, MachineLoader, ZAG_CORE};

pub const HOOK_MODULE_PREFIX: &str = "zag:hook/";

pub struct SharedHooks<'l> {
    loader: &'l MachineLoader,
    names: Names,
    imports: Vec<String>,
    modules: Vec<HookModule>,
}

impl<'l> SharedHooks<'l> {
    pub fn new(loader: &'l MachineLoader, scoping: &Scoping) -> Self {
        let mut names = Names::default();
        for name in scoping.symbol_names() {
            names.reserve(name);
        }
        for name in scoping.root_unresolved_references().keys() {
            names.reserve(name);
        }
        Self {
            loader,
            names,
            imports: Vec::new(),
            modules: Vec::new(),
        }
    }

    pub fn add(
        &mut self,
        hook: &GeneratedHook,
        loaded: &LoadedMachine,
        options: HookOptions,
    ) -> Result<String, Diagnostic> {
        let machine_dir = loaded
            .machine_module
            .path
            .parent()
            .unwrap_or(Path::new("."));
        let id = hook_module_id(loaded, options);
        let (code, map) = hook_module(self.loader, hook, machine_dir, &id)?;
        let local = self.names.fresh(&hook.name);
        let specifier = if local == hook.name {
            local.clone()
        } else {
            format!("{} as {local}", hook.name)
        };
        self.imports
            .push(format!("import {{ {specifier} }} from {};", js_string(&id)));
        self.modules.push(HookModule {
            id,
            name: hook.name.clone(),
            code,
            map,
        });
        Ok(local)
    }

    pub fn finish(self) -> (String, Vec<HookModule>) {
        (self.imports.join("\n"), self.modules)
    }
}

pub fn hook_module_id(loaded: &LoadedMachine, options: HookOptions) -> String {
    let name = loaded.package.rsplit('/').next().unwrap_or(&loaded.package);
    let key = format!(
        "{}@{}\0{}",
        loaded.package,
        loaded.version,
        if options.expose_service {
            "service"
        } else {
            "api"
        }
    );
    format!("{HOOK_MODULE_PREFIX}{name}.js?spec={:016x}", fnv1a(&key))
}

fn fnv1a(text: &str) -> u64 {
    text.bytes().fold(0xcbf2_9ce4_8422_2325, |hash, byte| {
        (hash ^ u64::from(byte)).wrapping_mul(0x0100_0000_01b3)
    })
}

fn hook_module(
    loader: &MachineLoader,
    hook: &GeneratedHook,
    machine_dir: &Path,
    id: &str,
) -> Result<(String, String), Diagnostic> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &hook.code, SourceType::mjs()).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(invariant(format!("generated hook does not parse: {error}")));
    }
    let mut edits = Vec::new();
    let mut exported = false;
    for statement in &parsed.program.body {
        match statement {
            Statement::ImportDeclaration(declaration) => {
                let source = resolve_import(loader, &declaration.source.value, machine_dir)?;
                if source != declaration.source.value.as_str() {
                    edits.push(Edit {
                        span: declaration.source.span,
                        text: js_string(&source),
                    });
                }
            }
            Statement::ExportDeclaration(export) => {
                exported |= matches!(
                    &export.declaration,
                    Declaration::FunctionDeclaration(function)
                        if function.id.as_ref().is_some_and(|id| id.name == hook.name.as_str())
                );
            }
            Statement::ExportNamedDeclaration(_)
            | Statement::ExportDefaultDeclaration(_)
            | Statement::ExportAllDeclaration(_) => {
                return Err(invariant(
                    "generated hook has an export other than the hook",
                ));
            }
            _ => {}
        }
    }
    if !exported {
        return Err(invariant(format!(
            "generated code does not export {}",
            hook.name
        )));
    }
    let path = id.split('?').next().unwrap_or(id);
    let (code, map) = sourcemap::apply(&hook.code, Path::new(path), &edits);
    Ok((code, map))
}

fn resolve_import(
    loader: &MachineLoader,
    source: &str,
    machine_dir: &Path,
) -> Result<String, Diagnostic> {
    if Path::new(source).is_file() || is_react(source) {
        return Ok(source.to_string());
    }
    loader
        .resolve(machine_dir, source)
        .or_else(|| {
            let core = loader.resolve(machine_dir, ZAG_CORE)?;
            loader.resolve(core.parent()?, source)
        })
        .map(|path| path.to_string_lossy().into_owned())
        .ok_or_else(|| {
            Diagnostic::new(
                DiagnosticCode::UnresolvedMachine,
                format!(
                    "cannot resolve \"{source}\", imported by the generated hook, from {}",
                    machine_dir.display()
                ),
                Span::default(),
            )
        })
}

fn is_react(source: &str) -> bool {
    ["react", "react-dom"].iter().any(|package| {
        source == *package
            || source
                .strip_prefix(package)
                .is_some_and(|rest| rest.starts_with('/'))
    })
}

fn invariant(message: impl Into<String>) -> Diagnostic {
    Diagnostic::new(DiagnosticCode::Invariant, message, Span::default())
}
