use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_ast::ast::{
    Argument, BindingPattern, Declaration, Expression, Program, Statement, VariableDeclaration,
};
use oxc_codegen::Codegen;
use oxc_parser::Parser;
use oxc_resolver::ResolveOptions;
use oxc_semantic::SemanticBuilder;
use oxc_span::{SourceType, Span};
use oxc_syntax::module_record::{
    ExportExportName, ExportImportName, ExportLocalName, ImportImportName, ModuleRecord,
};
use oxc_transformer::{TransformOptions, Transformer, TypeScriptOptions};

use crate::cross_file::ExportMap;
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::source_fs::{SourceFs, SourceResolver};
use crate::source_reads::{read_source, reading_from};

pub const ZAG_CORE: &str = "@zag-js/core";
pub const SUPPORTED_CORE_VERSION: &str = "2.0.0-next.3";

const MAX_EXPORT_DEPTH: usize = 16;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SourceModule {
    pub path: PathBuf,
    pub source: String,
}

impl SourceModule {
    pub fn slice(&self, span: Span) -> &str {
        &self.source[span.start as usize..span.end as usize]
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LoadedMachine {
    pub package: String,
    pub version: String,
    pub core_version: String,
    pub machine_module: SourceModule,
    pub machine_config: Span,
    pub connect_module: SourceModule,
    pub connect: Span,
}

impl LoadedMachine {
    pub fn machine_config_source(&self) -> &str {
        self.machine_module.slice(self.machine_config)
    }

    pub fn connect_source(&self) -> &str {
        self.connect_module.slice(self.connect)
    }
}

pub struct MachineLoader {
    fs: SourceFs,
    resolver: SourceResolver,
}

impl Default for MachineLoader {
    fn default() -> Self {
        Self::new()
    }
}

struct ExportTarget {
    module: SourceModule,
    local: String,
}

enum Lookup {
    Found(ExportTarget),
    Missing,
}

impl MachineLoader {
    pub fn new() -> Self {
        Self::with_fs(SourceFs::Os)
    }

    pub fn with_fs(fs: SourceFs) -> Self {
        Self {
            fs: fs.clone(),
            resolver: SourceResolver::new_with_file_system(
                fs,
                ResolveOptions {
                    condition_names: vec!["import".into(), "module".into(), "default".into()],
                    main_fields: vec!["module".into(), "main".into()],
                    extensions: vec![
                        ".mjs".into(),
                        ".js".into(),
                        ".mts".into(),
                        ".ts".into(),
                        ".tsx".into(),
                        ".jsx".into(),
                        ".json".into(),
                    ],
                    ..ResolveOptions::default()
                },
            ),
        }
    }

    pub fn fs(&self) -> &SourceFs {
        &self.fs
    }

    pub fn reading<T>(&self, run: impl FnOnce() -> T) -> T {
        reading_from(&self.fs, run)
    }

    pub fn load(&self, from_dir: &Path, specifier: &str) -> Result<LoadedMachine, Diagnostic> {
        self.reading(|| self.load_machine(from_dir, specifier))
    }

    fn load_machine(&self, from_dir: &Path, specifier: &str) -> Result<LoadedMachine, Diagnostic> {
        let entry = self
            .resolver
            .resolve(from_dir, specifier)
            .map_err(|error| unresolved(format!("cannot resolve \"{specifier}\": {error}")))?;
        let package_json = entry
            .package_json()
            .ok_or_else(|| unresolved(format!("\"{specifier}\" has no package.json")))?;
        let package = package_json.name().unwrap_or(specifier).to_string();
        let version = package_json.version().unwrap_or_default().to_string();
        let entry_path = entry.full_path();

        let machine = self.find_export(&entry_path, "machine", specifier)?;
        let connect = self.find_export(&entry_path, "connect", specifier)?;

        let core_version = self.core_version(&machine.module.path)?;
        if core_version != SUPPORTED_CORE_VERSION {
            return Err(Diagnostic::new(
                DiagnosticCode::UnsupportedCoreVersion,
                format!(
                    "{package}@{version} uses {ZAG_CORE}@{core_version}, supported is {SUPPORTED_CORE_VERSION}"
                ),
                Span::default(),
            ));
        }

        let machine_config = find_machine_config(&machine.module, &machine.local)?;
        let connect_span = find_function(&connect.module, &connect.local)?;

        Ok(LoadedMachine {
            package,
            version,
            core_version,
            machine_module: machine.module,
            machine_config,
            connect_module: connect.module,
            connect: connect_span,
        })
    }

    pub fn export_map<'r>(&'r self, boundary: &'r dyn Fn(&str) -> bool) -> ExportMap<'r> {
        ExportMap::new(&self.resolver, boundary)
    }

    pub fn resolve(&self, from_dir: &Path, specifier: &str) -> Option<PathBuf> {
        self.resolver
            .resolve(from_dir, specifier)
            .ok()
            .map(|resolution| resolution.full_path())
    }

    pub fn package_version(&self, from_dir: &Path, specifier: &str) -> Option<String> {
        self.resolver
            .resolve(from_dir, specifier)
            .ok()?
            .package_json()?
            .version()
            .map(str::to_string)
    }

    fn core_version(&self, machine_path: &Path) -> Result<String, Diagnostic> {
        let dir = machine_path.parent().unwrap_or(machine_path);
        let core = self
            .resolver
            .resolve(dir, ZAG_CORE)
            .map_err(|error| unresolved(format!("cannot resolve \"{ZAG_CORE}\": {error}")))?;
        core.package_json()
            .and_then(|json| json.version())
            .map(str::to_string)
            .ok_or_else(|| unresolved(format!("\"{ZAG_CORE}\" has no version")))
    }

    fn find_export(
        &self,
        entry: &Path,
        name: &str,
        specifier: &str,
    ) -> Result<ExportTarget, Diagnostic> {
        match self.lookup_export(entry, name, 0)? {
            Lookup::Found(target) => Ok(target),
            Lookup::Missing => Err(unresolved(format!(
                "\"{specifier}\" does not export \"{name}\""
            ))),
        }
    }

    fn lookup_export(&self, path: &Path, name: &str, depth: usize) -> Result<Lookup, Diagnostic> {
        if depth > MAX_EXPORT_DEPTH {
            return Err(unresolved(format!(
                "export chain for \"{name}\" is deeper than {MAX_EXPORT_DEPTH} modules"
            )));
        }
        let module = read_module(path)?;
        let allocator = Allocator::default();
        let parsed = parse(&allocator, &module)?;
        let record = &parsed.module_record;

        let mut next: Option<(String, String)> = None;
        let mut local: Option<String> = None;

        for entry in record.local_export_entries.iter() {
            if export_name(&entry.export_name) != Some(name) {
                continue;
            }
            let local_name = match &entry.local_name {
                ExportLocalName::Name(n) | ExportLocalName::Default(n) => n.name.to_string(),
                ExportLocalName::Null => continue,
            };
            match import_binding(record, &local_name) {
                Some(ImportBinding::Named { request, imported }) => {
                    next = Some((request, imported));
                }
                Some(ImportBinding::Namespace) => {
                    return Err(Diagnostic::unsupported_construct(
                        &format!("namespace re-export of \"{name}\""),
                        entry.span,
                    ));
                }
                None => local = Some(local_name),
            }
            break;
        }

        if next.is_none() && local.is_none() {
            for entry in record.indirect_export_entries.iter() {
                if export_name(&entry.export_name) != Some(name) {
                    continue;
                }
                let (Some(request), ExportImportName::Name(imported)) =
                    (&entry.module_request, &entry.import_name)
                else {
                    return Err(Diagnostic::unsupported_construct(
                        &format!("namespace re-export of \"{name}\""),
                        entry.span,
                    ));
                };
                next = Some((request.name.to_string(), imported.name.to_string()));
                break;
            }
        }

        let stars: Vec<String> = record
            .star_export_entries
            .iter()
            .filter_map(|entry| entry.module_request.as_ref())
            .map(|request| request.name.to_string())
            .collect();
        drop(parsed);

        if let Some(local) = local {
            return Ok(Lookup::Found(ExportTarget { module, local }));
        }

        let dir = module.path.parent().unwrap_or(&module.path).to_path_buf();
        if let Some((request, imported)) = next {
            let target = self.resolve_module(&dir, &request)?;
            return match self.lookup_export(&target, &imported, depth + 1)? {
                Lookup::Found(found) => Ok(Lookup::Found(found)),
                Lookup::Missing => Err(unresolved(format!(
                    "\"{request}\" does not export \"{imported}\""
                ))),
            };
        }

        if name != "default" {
            for request in stars {
                let target = self.resolve_module(&dir, &request)?;
                if let Lookup::Found(found) = self.lookup_export(&target, name, depth + 1)? {
                    return Ok(Lookup::Found(found));
                }
            }
        }

        Ok(Lookup::Missing)
    }

    fn resolve_module(&self, dir: &Path, request: &str) -> Result<PathBuf, Diagnostic> {
        self.resolver
            .resolve(dir, request)
            .map(|resolution| resolution.full_path())
            .map_err(|error| unresolved(format!("cannot resolve \"{request}\": {error}")))
    }
}

enum ImportBinding {
    Named { request: String, imported: String },
    Namespace,
}

fn import_binding(record: &ModuleRecord<'_>, local: &str) -> Option<ImportBinding> {
    record
        .import_entries
        .iter()
        .find(|entry| entry.local_name.name == local)
        .map(|entry| match &entry.import_name {
            ImportImportName::Name(imported) => ImportBinding::Named {
                request: entry.module_request.name.to_string(),
                imported: imported.name.to_string(),
            },
            ImportImportName::Default(_) => ImportBinding::Named {
                request: entry.module_request.name.to_string(),
                imported: "default".to_string(),
            },
            ImportImportName::NamespaceObject => ImportBinding::Namespace,
        })
}

fn export_name<'a>(name: &'a ExportExportName<'_>) -> Option<&'a str> {
    match name {
        ExportExportName::Name(n) => Some(n.name.as_str()),
        ExportExportName::Default(_) => Some("default"),
        ExportExportName::Null => None,
    }
}

fn unresolved(message: String) -> Diagnostic {
    Diagnostic::new(DiagnosticCode::UnresolvedMachine, message, Span::default())
}

fn read_module(path: &Path) -> Result<SourceModule, Diagnostic> {
    let source = read_source(path)
        .map_err(|error| unresolved(format!("cannot read {}: {error}", path.display())))?;
    let source_type = SourceType::from_path(path).unwrap_or_default();
    let source = if source_type.is_typescript() {
        strip_types(path, &source, source_type)?
    } else {
        source
    };
    Ok(SourceModule {
        path: path.to_path_buf(),
        source,
    })
}

fn strip_types(path: &Path, source: &str, source_type: SourceType) -> Result<String, Diagnostic> {
    let allocator = Allocator::default();
    let parse_error = |error: String| {
        Diagnostic::new(
            DiagnosticCode::ParseError,
            format!("{}: {error}", path.display()),
            Span::default(),
        )
    };
    let mut parsed = Parser::new(&allocator, source, source_type.with_module(true)).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(parse_error(error.to_string()));
    }
    let scoping = SemanticBuilder::new()
        .build(&parsed.program)
        .semantic
        .into_scoping();
    let options = TransformOptions {
        typescript: TypeScriptOptions {
            only_remove_type_imports: true,
            ..TypeScriptOptions::default()
        },
        ..TransformOptions::default()
    };
    let transformed = Transformer::new(&allocator, path, &options)
        .build_with_scoping(scoping, &mut parsed.program);
    if let Some(error) = transformed.diagnostics.first() {
        return Err(parse_error(error.to_string()));
    }
    Ok(Codegen::new().build(&parsed.program).code)
}

fn parse<'a>(
    allocator: &'a Allocator,
    module: &'a SourceModule,
) -> Result<oxc_parser::ParserReturn<'a>, Diagnostic> {
    let source_type = SourceType::from_path(&module.path)
        .ok()
        .filter(|source_type| !source_type.is_typescript())
        .unwrap_or_else(SourceType::mjs)
        .with_module(true);
    let parsed = Parser::new(allocator, &module.source, source_type).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(Diagnostic::new(
            DiagnosticCode::ParseError,
            format!("{}: {error}", module.path.display()),
            Span::default(),
        ));
    }
    Ok(parsed)
}

pub(crate) fn top_level_variables<'p, 'a>(
    program: &'p Program<'a>,
) -> impl Iterator<Item = &'p VariableDeclaration<'a>> {
    program.body.iter().filter_map(|statement| match statement {
        Statement::VariableDeclaration(declaration) => Some(&**declaration),
        Statement::ExportDeclaration(export) => match &export.declaration {
            Declaration::VariableDeclaration(declaration) => Some(&**declaration),
            _ => None,
        },
        _ => None,
    })
}

fn create_machine_bindings(program: &Program<'_>, record: &ModuleRecord<'_>) -> Vec<String> {
    let mut names = Vec::new();
    let mut setups = Vec::new();
    for entry in record.import_entries.iter() {
        if entry.module_request.name != ZAG_CORE {
            continue;
        }
        if let ImportImportName::Name(imported) = &entry.import_name {
            match imported.name.as_str() {
                "createMachine" => names.push(entry.local_name.name.to_string()),
                "setup" => setups.push(entry.local_name.name.to_string()),
                _ => {}
            }
        }
    }
    for declaration in top_level_variables(program) {
        for declarator in declaration.declarations.iter() {
            let Some(Expression::CallExpression(call)) = &declarator.init else {
                continue;
            };
            let Expression::Identifier(callee) = &call.callee else {
                continue;
            };
            if !setups.iter().any(|setup| setup == callee.name.as_str()) {
                continue;
            }
            let BindingPattern::ObjectPattern(pattern) = &declarator.id else {
                continue;
            };
            for property in pattern.properties.iter() {
                if property.computed
                    || property.key.static_name().as_deref() != Some("createMachine")
                {
                    continue;
                }
                if let BindingPattern::BindingIdentifier(id) = &property.value {
                    names.push(id.name.to_string());
                }
            }
        }
    }
    names
}

fn find_machine_config(module: &SourceModule, local: &str) -> Result<Span, Diagnostic> {
    let allocator = Allocator::default();
    let parsed = parse(&allocator, module)?;
    let create_machine = create_machine_bindings(&parsed.program, &parsed.module_record);

    for declaration in top_level_variables(&parsed.program) {
        for declarator in declaration.declarations.iter() {
            let BindingPattern::BindingIdentifier(id) = &declarator.id else {
                continue;
            };
            if id.name != local {
                continue;
            }
            let Some(Expression::CallExpression(call)) = &declarator.init else {
                return Err(Diagnostic::unsupported_construct(
                    "machine that is not a createMachine(...) call",
                    declarator.span,
                ));
            };
            let is_create_machine = matches!(
                &call.callee,
                Expression::Identifier(callee)
                    if create_machine.iter().any(|name| name == callee.name.as_str())
            );
            if !is_create_machine {
                return Err(Diagnostic::unsupported_construct(
                    "machine created without createMachine from @zag-js/core",
                    call.span,
                ));
            }
            return match call.arguments.first() {
                Some(Argument::ObjectExpression(config)) => Ok(config.span),
                _ => Err(Diagnostic::unsupported_construct(
                    "createMachine without an inline config object",
                    call.span,
                )),
            };
        }
    }

    Err(unresolved(format!(
        "no top-level \"{local}\" declaration in {}",
        module.path.display()
    )))
}

fn find_function(module: &SourceModule, local: &str) -> Result<Span, Diagnostic> {
    let allocator = Allocator::default();
    let parsed = parse(&allocator, module)?;

    for statement in parsed.program.body.iter() {
        let function = match statement {
            Statement::FunctionDeclaration(function) => Some(function),
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::FunctionDeclaration(function) => Some(function),
                _ => None,
            },
            _ => None,
        };
        if let Some(function) = function
            && function.id.as_ref().is_some_and(|id| id.name == local)
        {
            return Ok(function.span);
        }
    }

    for declaration in top_level_variables(&parsed.program) {
        for declarator in declaration.declarations.iter() {
            let BindingPattern::BindingIdentifier(id) = &declarator.id else {
                continue;
            };
            if id.name != local {
                continue;
            }
            return match &declarator.init {
                Some(Expression::FunctionExpression(function)) => Ok(function.span),
                Some(Expression::ArrowFunctionExpression(arrow)) => Ok(arrow.span),
                _ => Err(Diagnostic::unsupported_construct(
                    "connect that is not a function",
                    declarator.span,
                )),
            };
        }
    }

    Err(unresolved(format!(
        "no top-level \"{local}\" function in {}",
        module.path.display()
    )))
}
