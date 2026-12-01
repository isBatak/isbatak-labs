use std::collections::{BTreeMap, BTreeSet, HashSet};
use std::path::{Component, Path, PathBuf};

use oxc_ast::ast::{IdentifierReference, ImportDeclarationSpecifier, Program, Statement};
use oxc_ast_visit::Visit;
use oxc_semantic::Scoping;
use oxc_span::{GetSpan, Span};
use oxc_syntax::symbol::SymbolId;

use super::rewrite::js_string;
use crate::diagnostics::Diagnostic;
use crate::machine_loader::ZAG_CORE;

pub struct ModuleParts {
    pub imports: Vec<String>,
    pub statements: Vec<String>,
}

pub fn module_parts(
    program: &Program<'_>,
    scoping: &Scoping,
    source: &str,
    module_path: &Path,
    config: Span,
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
        if overlaps(statement.span(), config) {
            if reported.insert(symbol) {
                diagnostics.push(Diagnostic::unsupported_construct(
                    &format!(
                        "reference to \"{}\", which is declared with the machine config",
                        scoping.symbol_name(symbol)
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
        let mut named: BTreeMap<usize, String> = BTreeMap::new();
        for (position, specifier) in specifiers.iter().enumerate() {
            let local = specifier.local();
            if !needed.contains(&local.symbol_id()) {
                continue;
            }
            if source_value == ZAG_CORE {
                diagnostics.push(Diagnostic::unsupported_construct(
                    &format!(
                        "import of \"{}\" from {ZAG_CORE} used by an implementation",
                        local.name
                    ),
                    local.span,
                ));
                continue;
            }
            let specifier_source = js_string(&import_source(module_path, source_value));
            match specifier {
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(namespace) => {
                    imports.push(format!(
                        "import * as {} from {specifier_source};",
                        namespace.local.name
                    ))
                }
                ImportDeclarationSpecifier::ImportDefaultSpecifier(default) => {
                    named.insert(position, format!("default as {}", default.local.name));
                }
                ImportDeclarationSpecifier::ImportSpecifier(specifier) => {
                    let imported = specifier.imported.name();
                    let local = specifier.local.name.as_str();
                    named.insert(
                        position,
                        if imported == local {
                            local.to_string()
                        } else {
                            format!("{imported} as {local}")
                        },
                    );
                }
            }
        }
        if !named.is_empty() {
            imports.push(format!(
                "import {{ {} }} from {};",
                named.into_values().collect::<Vec<_>>().join(", "),
                js_string(&import_source(module_path, source_value))
            ));
        }
    }

    let statements = statements
        .into_iter()
        .map(|index| match &program.body[index] {
            Statement::ExportDeclaration(export) => {
                slice(source, export.declaration.span()).to_string()
            }
            statement => slice(source, statement.span()).to_string(),
        })
        .filter(|text| !text.is_empty())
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
