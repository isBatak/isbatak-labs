use std::collections::{BTreeSet, HashSet};
use std::path::{Component, Path, PathBuf};

use oxc_ast::ast::{IdentifierReference, ImportDeclarationSpecifier, Program, Statement};
use oxc_ast_visit::Visit;
use oxc_semantic::Scoping;
use oxc_span::{GetSpan, Span};
use oxc_syntax::symbol::SymbolId;

use super::rewrite::js_string;
use crate::diagnostics::Diagnostic;
use crate::machine_loader::ZAG_CORE;

const PURE_CORE_HELPERS: &[&str] = &["mergeProps"];

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub enum ImportKind {
    Namespace,
    Named(String),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ImportItem {
    pub source: String,
    pub kind: ImportKind,
    pub local: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CopiedStatement {
    pub text: String,
    pub names: Vec<String>,
}

#[derive(Debug, Default)]
pub struct ModuleParts {
    pub imports: Vec<ImportItem>,
    pub statements: Vec<CopiedStatement>,
}

impl ModuleParts {
    pub fn names(&self) -> impl Iterator<Item = &str> {
        self.imports
            .iter()
            .map(|import| import.local.as_str())
            .chain(
                self.statements
                    .iter()
                    .flat_map(|statement| statement.names.iter().map(String::as_str)),
            )
    }
}

pub fn render_imports(items: &[ImportItem]) -> Vec<String> {
    enum Line {
        Namespace(String, String),
        Named(String, Vec<String>),
    }
    let mut lines: Vec<Line> = Vec::new();
    for item in items {
        match &item.kind {
            ImportKind::Namespace => {
                lines.push(Line::Namespace(item.local.clone(), item.source.clone()));
            }
            ImportKind::Named(imported) => {
                let specifier = if *imported == item.local {
                    item.local.clone()
                } else {
                    format!("{imported} as {}", item.local)
                };
                let existing = lines.iter_mut().find_map(|line| match line {
                    Line::Named(source, specifiers) if *source == item.source => Some(specifiers),
                    _ => None,
                });
                match existing {
                    Some(specifiers) => specifiers.push(specifier),
                    None => lines.push(Line::Named(item.source.clone(), vec![specifier])),
                }
            }
        }
    }
    lines
        .into_iter()
        .map(|line| match line {
            Line::Namespace(local, source) => {
                format!("import * as {local} from {};", js_string(&source))
            }
            Line::Named(source, specifiers) => format!(
                "import {{ {} }} from {};",
                specifiers.join(", "),
                js_string(&source)
            ),
        })
        .collect()
}

pub fn module_parts(
    program: &Program<'_>,
    scoping: &Scoping,
    source: &str,
    module_path: &Path,
    owner: (Span, &str),
    used: impl IntoIterator<Item = (Span, SymbolId)>,
    diagnostics: &mut Vec<Diagnostic>,
) -> ModuleParts {
    let mut needed: HashSet<SymbolId> = HashSet::new();
    let mut pending: Vec<(Span, SymbolId)> = used.into_iter().collect();
    let mut statements: BTreeSet<usize> = BTreeSet::new();
    let mut reported: HashSet<SymbolId> = HashSet::new();

    while let Some((use_span, symbol)) = pending.pop() {
        if !needed.insert(symbol) {
            continue;
        }
        if scoping.symbol_flags(symbol).is_import() {
            continue;
        }
        let declared = scoping.symbol_span(symbol);
        let Some(index) = program
            .body
            .iter()
            .position(|statement| contains(statement.span(), declared))
        else {
            continue;
        };
        let statement = &program.body[index];
        if overlaps(statement.span(), owner.0) {
            if reported.insert(symbol) {
                diagnostics.push(Diagnostic::unsupported_construct(
                    &format!(
                        "reference to \"{}\", which is declared with {}",
                        scoping.symbol_name(symbol),
                        owner.1
                    ),
                    use_span,
                ));
            }
            continue;
        }
        if statements.insert(index) {
            let mut finder = RootRefs {
                scoping,
                found: Vec::new(),
            };
            finder.visit_statement(statement);
            pending.extend(finder.found);
        }
    }

    let mut imports = Vec::new();
    for statement in &program.body {
        let Statement::ImportDeclaration(declaration) = statement else {
            continue;
        };
        let Some(specifiers) = &declaration.specifiers else {
            continue;
        };
        let source_value = declaration.source.value.as_str();
        for specifier in specifiers {
            let local = specifier.local();
            if !needed.contains(&local.symbol_id()) {
                continue;
            }
            let pure_core_helper = matches!(
                specifier,
                ImportDeclarationSpecifier::ImportSpecifier(specifier)
                    if PURE_CORE_HELPERS.contains(&specifier.imported.name().as_str())
            );
            if source_value == ZAG_CORE && !pure_core_helper {
                diagnostics.push(Diagnostic::unsupported_construct(
                    &format!(
                        "import of \"{}\" from {ZAG_CORE} used by an implementation",
                        local.name
                    ),
                    local.span,
                ));
                continue;
            }
            let kind = match specifier {
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(_) => ImportKind::Namespace,
                ImportDeclarationSpecifier::ImportDefaultSpecifier(_) => {
                    ImportKind::Named("default".to_string())
                }
                ImportDeclarationSpecifier::ImportSpecifier(specifier) => {
                    ImportKind::Named(specifier.imported.name().to_string())
                }
            };
            imports.push(ImportItem {
                source: import_source(module_path, source_value),
                kind,
                local: local.name.to_string(),
            });
        }
    }

    let root = scoping.root_scope_id();
    let statements = statements
        .into_iter()
        .map(|index| {
            let statement = &program.body[index];
            let span = match statement {
                Statement::ExportDeclaration(export) => export.declaration.span(),
                statement => statement.span(),
            };
            let names = scoping
                .symbol_ids()
                .filter(|symbol| scoping.symbol_scope_id(*symbol) == root)
                .filter(|symbol| contains(span, scoping.symbol_span(*symbol)))
                .map(|symbol| scoping.symbol_name(symbol).to_string())
                .collect();
            CopiedStatement {
                text: slice(source, span).to_string(),
                names,
            }
        })
        .filter(|statement| !statement.text.is_empty())
        .collect();

    ModuleParts {
        imports,
        statements,
    }
}

struct RootRefs<'s> {
    scoping: &'s Scoping,
    found: Vec<(Span, SymbolId)>,
}

impl<'a> Visit<'a> for RootRefs<'_> {
    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        if let Some(symbol) = self.scoping.get_reference(id.reference_id()).symbol_id()
            && self.scoping.symbol_scope_id(symbol) == self.scoping.root_scope_id()
        {
            self.found.push((id.span, symbol));
        }
    }
}

fn import_source(module_path: &Path, source: &str) -> String {
    if !source.starts_with('.') {
        return source.to_string();
    }
    let joined = module_path
        .parent()
        .unwrap_or_else(|| Path::new(""))
        .join(source);
    let mut normal = PathBuf::new();
    for component in joined.components() {
        match component {
            Component::CurDir => {}
            Component::ParentDir => {
                normal.pop();
            }
            component => normal.push(component),
        }
    }
    normal.to_string_lossy().replace('\\', "/")
}

fn slice(source: &str, span: Span) -> &str {
    &source[span.start as usize..span.end as usize]
}

fn contains(outer: Span, inner: Span) -> bool {
    outer.start <= inner.start && inner.end <= outer.end
}

fn overlaps(a: Span, b: Span) -> bool {
    a.start < b.end && b.start < a.end
}
