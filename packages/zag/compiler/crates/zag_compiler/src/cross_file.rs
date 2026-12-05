use std::cell::RefCell;
use std::collections::{BTreeSet, HashMap};
use std::path::{Path, PathBuf};
use std::rc::Rc;

use oxc_allocator::Allocator;
use oxc_ast::ast::{
    Argument, ArrowFunctionBody, BindingPattern, Declaration, Expression, FunctionBody,
    ObjectPropertyKind, PropertyKind, Statement, VariableDeclaration,
};
use oxc_parser::Parser;
use oxc_span::SourceType;
use oxc_syntax::module_record::{
    ExportExportName, ExportImportName, ExportLocalName, ImportImportName,
};

use crate::source_fs::SourceResolver;
use crate::source_reads::read_source;

const MAX_DEPTH: usize = 32;
const NAMESPACE_HELPERS: [&str; 2] = ["__exportAll", "__export"];

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Imported {
    Name(String),
    Namespace,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Origin {
    Package {
        specifier: String,
        dir: PathBuf,
        imported: Imported,
    },
    Local {
        path: PathBuf,
        local: String,
    },
    Module(PathBuf),
}

#[derive(Default)]
struct ModuleExports {
    locals: HashMap<String, String>,
    imports: HashMap<String, (String, Imported)>,
    indirect: HashMap<String, (String, Imported)>,
    stars: Vec<String>,
    namespace_objects: HashMap<String, HashMap<String, String>>,
}

pub struct ExportMap<'r> {
    resolver: &'r SourceResolver,
    boundary: &'r dyn Fn(&str) -> bool,
    modules: RefCell<HashMap<PathBuf, Option<Rc<ModuleExports>>>>,
    read: RefCell<BTreeSet<PathBuf>>,
}

impl<'r> ExportMap<'r> {
    pub fn new(resolver: &'r SourceResolver, boundary: &'r dyn Fn(&str) -> bool) -> Self {
        Self {
            resolver,
            boundary,
            modules: RefCell::default(),
            read: RefCell::default(),
        }
    }

    pub fn import(&self, from_dir: &Path, specifier: &str, imported: &Imported) -> Option<Origin> {
        self.request(from_dir, specifier, imported, 0)
    }

    pub fn export(&self, path: &Path, name: &str) -> Option<Origin> {
        self.export_at(path, name, 0)
    }

    pub fn member(&self, origin: &Origin, key: &str) -> Option<Origin> {
        match origin {
            Origin::Module(path) => self.export(path, key),
            Origin::Package {
                specifier,
                dir,
                imported: Imported::Namespace,
            } => Some(Origin::Package {
                specifier: specifier.clone(),
                dir: dir.clone(),
                imported: Imported::Name(key.to_string()),
            }),
            Origin::Package { .. } => None,
            Origin::Local { path, local } => {
                let module = self.module(path)?;
                let target = module.namespace_objects.get(local)?.get(key)?;
                self.binding(path, &module, target, 0)
            }
        }
    }

    pub fn files(&self) -> Vec<PathBuf> {
        self.read.borrow().iter().cloned().collect()
    }

    fn export_at(&self, path: &Path, name: &str, depth: usize) -> Option<Origin> {
        if depth > MAX_DEPTH {
            return None;
        }
        let module = self.module(path)?;
        let dir = path.parent().unwrap_or(path);
        if let Some(local) = module.locals.get(name) {
            return self.binding(path, &module, local, depth);
        }
        if let Some((request, imported)) = module.indirect.get(name) {
            return self.request(dir, request, imported, depth);
        }
        if name == "default" {
            return None;
        }
        let imported = Imported::Name(name.to_string());
        let mut packages = Vec::new();
        for request in &module.stars {
            if (self.boundary)(request) {
                packages.push(request);
            } else if let Some(origin) = self.request(dir, request, &imported, depth) {
                return Some(origin);
            }
        }
        packages
            .first()
            .and_then(|request| self.request(dir, request, &imported, depth))
    }

    fn binding(
        &self,
        path: &Path,
        module: &ModuleExports,
        local: &str,
        depth: usize,
    ) -> Option<Origin> {
        match module.imports.get(local) {
            Some((request, imported)) => {
                self.request(path.parent().unwrap_or(path), request, imported, depth)
            }
            None => Some(Origin::Local {
                path: path.to_path_buf(),
                local: local.to_string(),
            }),
        }
    }

    fn request(
        &self,
        dir: &Path,
        request: &str,
        imported: &Imported,
        depth: usize,
    ) -> Option<Origin> {
        if (self.boundary)(request) {
            return Some(Origin::Package {
                specifier: request.to_string(),
                dir: dir.to_path_buf(),
                imported: imported.clone(),
            });
        }
        let target = self.resolver.resolve(dir, request).ok()?.full_path();
        match imported {
            Imported::Name(name) => self.export_at(&target, name, depth + 1),
            Imported::Namespace => {
                self.module(&target)?;
                Some(Origin::Module(target))
            }
        }
    }

    fn module(&self, path: &Path) -> Option<Rc<ModuleExports>> {
        if let Some(cached) = self.modules.borrow().get(path) {
            return cached.clone();
        }
        let parsed = parse_exports(path).map(Rc::new);
        if parsed.is_some() {
            self.read.borrow_mut().insert(path.to_path_buf());
        }
        self.modules
            .borrow_mut()
            .insert(path.to_path_buf(), parsed.clone());
        parsed
    }
}

fn parse_exports(path: &Path) -> Option<ModuleExports> {
    let source_type = SourceType::from_path(path).ok()?.with_module(true);
    let source = read_source(path).ok()?;
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, source_type).parse();
    if !parsed.diagnostics.is_empty() {
        return None;
    }
    let record = &parsed.module_record;
    let mut exports = ModuleExports::default();
    for entry in &record.import_entries {
        if entry.is_type {
            continue;
        }
        let imported = match &entry.import_name {
            ImportImportName::Name(name) => Imported::Name(name.name.to_string()),
            ImportImportName::Default(_) => Imported::Name("default".to_string()),
            ImportImportName::NamespaceObject => Imported::Namespace,
        };
        exports.imports.insert(
            entry.local_name.name.to_string(),
            (entry.module_request.name.to_string(), imported),
        );
    }
    for entry in &record.local_export_entries {
        if entry.is_type {
            continue;
        }
        let (Some(name), ExportLocalName::Name(local) | ExportLocalName::Default(local)) =
            (export_name(&entry.export_name), &entry.local_name)
        else {
            continue;
        };
        exports
            .locals
            .insert(name.to_string(), local.name.to_string());
    }
    for entry in &record.indirect_export_entries {
        let (false, Some(name), Some(request)) = (
            entry.is_type,
            export_name(&entry.export_name),
            &entry.module_request,
        ) else {
            continue;
        };
        let imported = match &entry.import_name {
            ExportImportName::Name(imported) => Imported::Name(imported.name.to_string()),
            ExportImportName::All | ExportImportName::AllButDefault => Imported::Namespace,
            ExportImportName::Null => continue,
        };
        exports
            .indirect
            .insert(name.to_string(), (request.name.to_string(), imported));
    }
    exports.stars = record
        .star_export_entries
        .iter()
        .filter(|entry| !entry.is_type)
        .filter_map(|entry| entry.module_request.as_ref())
        .map(|request| request.name.to_string())
        .collect();
    for statement in &parsed.program.body {
        let declaration = match statement {
            Statement::VariableDeclaration(declaration) => &**declaration,
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::VariableDeclaration(declaration) => &**declaration,
                _ => continue,
            },
            _ => continue,
        };
        collect_namespace_objects(declaration, &mut exports.namespace_objects);
    }
    Some(exports)
}

fn collect_namespace_objects(
    declaration: &VariableDeclaration<'_>,
    objects: &mut HashMap<String, HashMap<String, String>>,
) {
    for declarator in &declaration.declarations {
        let (BindingPattern::BindingIdentifier(id), Some(Expression::CallExpression(call))) =
            (&declarator.id, &declarator.init)
        else {
            continue;
        };
        let Expression::Identifier(callee) = &call.callee else {
            continue;
        };
        if !NAMESPACE_HELPERS.contains(&callee.name.as_str()) {
            continue;
        }
        let [Argument::ObjectExpression(object)] = call.arguments.as_slice() else {
            continue;
        };
        let mut members = HashMap::new();
        for property in &object.properties {
            let ObjectPropertyKind::ObjectProperty(property) = property else {
                continue;
            };
            let Some(key) = property.key.static_name() else {
                continue;
            };
            if property.computed {
                continue;
            }
            let target = match (&property.kind, &property.value) {
                (PropertyKind::Init, Expression::ArrowFunctionExpression(arrow)) => {
                    match &arrow.body {
                        ArrowFunctionBody::FunctionBody(body) => returned_identifier(body),
                        body => body.as_expression().and_then(identifier),
                    }
                }
                (PropertyKind::Get, Expression::FunctionExpression(function)) => function
                    .body
                    .as_ref()
                    .and_then(|body| returned_identifier(body)),
                _ => None,
            };
            if let Some(target) = target {
                members.insert(key.to_string(), target);
            }
        }
        objects.insert(id.name.to_string(), members);
    }
}

fn returned_identifier(body: &FunctionBody<'_>) -> Option<String> {
    let [Statement::ReturnStatement(statement)] = body.statements.as_slice() else {
        return None;
    };
    identifier(statement.argument.as_ref()?)
}

fn identifier(value: &Expression<'_>) -> Option<String> {
    match value.without_parentheses() {
        Expression::Identifier(id) => Some(id.name.to_string()),
        _ => None,
    }
}

fn export_name<'a>(name: &'a ExportExportName<'_>) -> Option<&'a str> {
    match name {
        ExportExportName::Name(n) => Some(n.name.as_str()),
        ExportExportName::Default(_) => Some("default"),
        ExportExportName::Null => None,
    }
}
