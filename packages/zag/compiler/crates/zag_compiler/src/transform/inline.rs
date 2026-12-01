use std::collections::{HashMap, HashSet};
use std::path::Path;

use oxc_allocator::Allocator;
use oxc_ast::AstKind;
use oxc_ast::ast::{ImportDeclarationSpecifier, Statement};
use oxc_parser::Parser;
use oxc_semantic::{Scoping, SemanticBuilder};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::symbol::SymbolId;

use super::sourcemap::Edit;
use crate::codegen::GeneratedHook;
use crate::codegen::module::{ImportItem, ImportKind, render_imports};
use crate::codegen::names::Names;
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::machine_loader::{MachineLoader, ZAG_CORE};

pub struct Inliner<'l> {
    loader: &'l MachineLoader,
    names: Names,
    module_bindings: HashSet<String>,
    existing: HashMap<(String, ImportKind), String>,
    imports: Vec<ImportItem>,
    bodies: Vec<String>,
}

impl<'l> Inliner<'l> {
    pub fn new(
        loader: &'l MachineLoader,
        scoping: &Scoping,
        user_imports: Vec<ImportItem>,
    ) -> Self {
        let mut names = Names::default();
        for name in scoping.symbol_names() {
            names.reserve(name);
        }
        for name in scoping.root_unresolved_references().keys() {
            names.reserve(name);
        }
        let module_bindings = scoping
            .get_bindings(scoping.root_scope_id())
            .keys()
            .map(|name| name.to_string())
            .collect();
        let existing = user_imports
            .into_iter()
            .map(|item| ((item.source, item.kind), item.local))
            .collect();
        Self {
            loader,
            names,
            module_bindings,
            existing,
            imports: Vec::new(),
            bodies: Vec::new(),
        }
    }

    pub fn add(&mut self, hook: &GeneratedHook, machine_dir: &Path) -> Result<String, Diagnostic> {
        let allocator = Allocator::default();
        let parsed = Parser::new(&allocator, &hook.code, SourceType::mjs()).parse();
        if let Some(error) = parsed.diagnostics.first() {
            return Err(invariant(format!("generated hook does not parse: {error}")));
        }
        let program = &parsed.program;
        let semantic = SemanticBuilder::new()
            .with_build_nodes(true)
            .build(program)
            .semantic;
        let scoping = semantic.scoping();
        let nodes = semantic.nodes();

        for name in scoping.root_unresolved_references().keys() {
            if self.module_bindings.contains(name.as_str()) {
                return Err(Diagnostic::unsupported_construct(
                    &format!(
                        "module-level \"{name}\", which shadows a global the generated hook uses"
                    ),
                    Span::default(),
                ));
            }
        }

        let top: Vec<(SymbolId, String)> = scoping
            .get_bindings(scoping.root_scope_id())
            .iter()
            .map(|(name, symbol)| (*symbol, name.to_string()))
            .collect();
        let conflicts: HashSet<SymbolId> = top
            .iter()
            .filter(|(_, name)| self.names.contains(name))
            .map(|(symbol, _)| *symbol)
            .collect();
        for name in scoping.symbol_names() {
            self.names.reserve(name);
        }
        for name in scoping.root_unresolved_references().keys() {
            self.names.reserve(name);
        }

        let mut renames: HashMap<SymbolId, String> = HashMap::new();
        let mut edits: Vec<Edit> = Vec::new();
        for statement in &program.body {
            match statement {
                Statement::ImportDeclaration(declaration) => {
                    edits.push(Edit {
                        span: with_newline(&hook.code, declaration.span),
                        text: String::new(),
                    });
                    let source = self.import_source(&declaration.source.value, machine_dir)?;
                    for specifier in declaration.specifiers.iter().flatten() {
                        let local = specifier.local();
                        let kind = import_kind(specifier);
                        let key = (source.clone(), kind.clone());
                        let name = match self.existing.get(&key) {
                            Some(existing) => existing.clone(),
                            None => {
                                let name = if conflicts.contains(&local.symbol_id()) {
                                    self.names.fresh(&local.name)
                                } else {
                                    local.name.to_string()
                                };
                                self.existing.insert(key, name.clone());
                                self.imports.push(ImportItem {
                                    source: source.clone(),
                                    kind,
                                    local: name.clone(),
                                });
                                name
                            }
                        };
                        if name != local.name.as_str() {
                            renames.insert(local.symbol_id(), name);
                        }
                    }
                }
                Statement::ExportDeclaration(export) => edits.push(Edit {
                    span: Span::new(export.span.start, export.declaration.span().start),
                    text: String::new(),
                }),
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

        for (symbol, name) in &top {
            if !conflicts.contains(symbol) || scoping.symbol_flags(*symbol).is_import() {
                continue;
            }
            let fresh = self.names.fresh(name);
            edits.push(Edit {
                span: scoping.symbol_span(*symbol),
                text: fresh.clone(),
            });
            renames.insert(*symbol, fresh);
        }

        for (symbol, name) in &renames {
            let old = scoping.symbol_name(*symbol);
            for reference in scoping.get_resolved_reference_ids(*symbol) {
                let node = nodes.get_node(scoping.get_reference(*reference).node_id());
                let edit = match nodes.parent_kind(node.id()) {
                    AstKind::ObjectProperty(property) if property.shorthand => Edit {
                        span: property.span,
                        text: format!("{old}: {name}"),
                    },
                    AstKind::AssignmentTargetPropertyIdentifier(property) => Edit {
                        span: property.binding.span,
                        text: format!("{old}: {name}"),
                    },
                    _ => Edit {
                        span: node.kind().span(),
                        text: name.clone(),
                    },
                };
                edits.push(edit);
            }
        }

        let hook_symbol = scoping
            .get_bindings(scoping.root_scope_id())
            .get(hook.name.as_str())
            .copied()
            .ok_or_else(|| invariant(format!("generated code does not declare {}", hook.name)))?;
        let hook_name = renames
            .get(&hook_symbol)
            .cloned()
            .unwrap_or_else(|| hook.name.clone());

        self.bodies.push(splice(&hook.code, edits)?);
        Ok(hook_name)
    }

    pub fn finish(self) -> String {
        let mut block = render_imports(&self.imports).join("\n");
        for body in &self.bodies {
            block.push('\n');
            block.push_str(body.trim_end());
        }
        block
    }

    fn import_source(&self, source: &str, machine_dir: &Path) -> Result<String, Diagnostic> {
        if Path::new(source).is_file() || is_react(source) {
            return Ok(source.to_string());
        }
        self.loader
            .resolve(machine_dir, source)
            .or_else(|| {
                let core = self.loader.resolve(machine_dir, ZAG_CORE)?;
                self.loader.resolve(core.parent()?, source)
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
}

fn is_react(source: &str) -> bool {
    ["react", "react-dom"].iter().any(|package| {
        source == *package
            || source
                .strip_prefix(package)
                .is_some_and(|rest| rest.starts_with('/'))
    })
}

pub fn import_kind(specifier: &ImportDeclarationSpecifier<'_>) -> ImportKind {
    match specifier {
        ImportDeclarationSpecifier::ImportNamespaceSpecifier(_) => ImportKind::Namespace,
        ImportDeclarationSpecifier::ImportDefaultSpecifier(_) => {
            ImportKind::Named("default".to_string())
        }
        ImportDeclarationSpecifier::ImportSpecifier(specifier) => {
            ImportKind::Named(specifier.imported.name().to_string())
        }
    }
}

fn splice(code: &str, mut edits: Vec<Edit>) -> Result<String, Diagnostic> {
    edits.sort_by_key(|edit| (edit.span.start, edit.span.end));
    edits.dedup();
    let mut out = String::with_capacity(code.len());
    let mut offset = 0usize;
    for edit in &edits {
        let start = edit.span.start as usize;
        if start < offset {
            return Err(invariant(
                "overlapping edits while inlining the generated hook",
            ));
        }
        out.push_str(&code[offset..start]);
        out.push_str(&edit.text);
        offset = edit.span.end as usize;
    }
    out.push_str(&code[offset..]);
    Ok(out)
}

fn with_newline(code: &str, span: Span) -> Span {
    if code[span.end as usize..].starts_with('\n') {
        Span::new(span.start, span.end + 1)
    } else {
        span
    }
}

fn invariant(message: impl Into<String>) -> Diagnostic {
    Diagnostic::new(DiagnosticCode::Invariant, message, Span::default())
}
