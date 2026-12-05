use std::path::Path;

use oxc_allocator::Allocator;
use oxc_ast::ast::{ImportDeclarationSpecifier, ImportOrExportKind, Statement};
use oxc_parser::Parser;
use oxc_span::SourceType;

use crate::codegen::generate_hook;
use crate::diagnostics::Diagnostic;
use crate::ir::{Statechart, build_machine_ir};
use crate::machine_loader::MachineLoader;
use crate::transform::{
    TransformOptions, TransformOutput, is_machine_package, transform_with_options,
};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MachinePasses {
    pub specifier: String,
    pub package: Option<String>,
    pub version: Option<String>,
    pub machine_path: Option<String>,
    pub ir: Option<String>,
    pub statechart: Option<Statechart>,
    pub hook: Option<String>,
    pub diagnostics: Vec<Diagnostic>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Passes {
    pub machines: Vec<MachinePasses>,
    pub output: TransformOutput,
}

pub fn passes(
    loader: &MachineLoader,
    options: &TransformOptions,
    source: &str,
    path: &Path,
) -> Passes {
    let from_dir = path.parent().unwrap_or(Path::new("."));
    let machines = machine_imports(source, path)
        .into_iter()
        .map(|specifier| machine_passes(loader, from_dir, specifier))
        .collect();
    Passes {
        machines,
        output: transform_with_options(loader, options, source, path),
    }
}

fn machine_passes(loader: &MachineLoader, from_dir: &Path, specifier: String) -> MachinePasses {
    let mut passes = MachinePasses {
        specifier,
        package: None,
        version: None,
        machine_path: None,
        ir: None,
        statechart: None,
        hook: None,
        diagnostics: Vec::new(),
    };
    let loaded = match loader.load(from_dir, &passes.specifier) {
        Ok(loaded) => loaded,
        Err(diagnostic) => {
            passes.diagnostics.push(diagnostic);
            return passes;
        }
    };
    passes.package = Some(loaded.package.clone());
    passes.version = Some(loaded.version.clone());
    passes.machine_path = Some(loaded.machine_module.path.to_string_lossy().into_owned());
    let ir = match build_machine_ir(&loaded) {
        Ok(ir) => ir,
        Err(diagnostics) => {
            passes.diagnostics = diagnostics;
            return passes;
        }
    };
    passes.ir = Some(ir.dump(&loaded.machine_module.source));
    passes.statechart = Some(ir.statechart(&loaded.machine_module.source));
    match generate_hook(&loaded, &ir) {
        Ok(hook) => passes.hook = Some(hook.code),
        Err(diagnostics) => passes.diagnostics = diagnostics,
    }
    passes
}

fn machine_imports(source: &str, path: &Path) -> Vec<String> {
    let allocator = Allocator::default();
    let source_type = SourceType::from_path(path).unwrap_or_default();
    let parsed = Parser::new(&allocator, source, source_type).parse();
    let mut specifiers: Vec<String> = Vec::new();
    for statement in &parsed.program.body {
        let Statement::ImportDeclaration(import) = statement else {
            continue;
        };
        let specifier = import.source.value.as_str();
        if import.import_kind == ImportOrExportKind::Type
            || !is_machine_package(specifier)
            || specifiers.iter().any(|seen| seen == specifier)
        {
            continue;
        }
        let imports_machine = import
            .specifiers
            .iter()
            .flatten()
            .any(|imported| match imported {
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(_) => true,
                ImportDeclarationSpecifier::ImportSpecifier(named) => {
                    named.import_kind != ImportOrExportKind::Type
                        && named.imported.name() == "machine"
                }
                ImportDeclarationSpecifier::ImportDefaultSpecifier(_) => false,
            });
        if imports_machine {
            specifiers.push(specifier.to_string());
        }
    }
    specifiers
}
