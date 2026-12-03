use std::collections::{BTreeSet, HashMap};
use std::fs;
use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_ast::ast::{
    Argument, ArrayExpressionElement, ArrowFunctionBody, BindingPattern, Expression,
    ImportDeclarationSpecifier, JSXAttributeItem, JSXAttributeName, JSXAttributeValue, JSXElement,
    ObjectPropertyKind, Program, Statement,
};
use oxc_parser::Parser;
use oxc_span::{GetSpan, SourceType, Span};

use super::pairing::{
    binding_name, component, created_splitter, identifier_name, jsx_call, named_imports,
    property_key, single_const,
};
use super::shared::{HOOK_MODULE_PREFIX, resolve_import};
use super::sourcemap::{self, Edit};
use super::specialise::{Literal, Spec};
use crate::codegen::rewrite::js_string;
use crate::machine_loader::MachineLoader;

#[derive(Debug, Clone, PartialEq, Eq)]
enum Keys {
    Only(BTreeSet<String>),
    Except(BTreeSet<String>),
}

impl Keys {
    fn admits(&self, key: &str) -> bool {
        match self {
            Self::Only(keys) => keys.contains(key),
            Self::Except(keys) => !keys.contains(key),
        }
    }

    fn only(&self, keys: &[String]) -> Self {
        Self::Only(
            keys.iter()
                .filter(|key| self.admits(key))
                .cloned()
                .collect(),
        )
    }

    fn without(&self, keys: &[String]) -> Self {
        match self {
            Self::Only(admitted) => Self::Only(
                admitted
                    .iter()
                    .filter(|key| !keys.contains(key))
                    .cloned()
                    .collect(),
            ),
            Self::Except(excluded) => Self::Except(
                excluded
                    .iter()
                    .cloned()
                    .chain(keys.iter().cloned())
                    .collect(),
            ),
        }
    }
}

#[derive(Debug, Clone)]
pub(super) struct UseFlow {
    pub path: PathBuf,
    pub name: String,
    pub package: String,
    keys: Keys,
    argument: Span,
}

impl UseFlow {
    pub fn admitted(&self, literals: &Spec) -> Spec {
        literals
            .iter()
            .filter(|(key, _)| self.keys.admits(key))
            .cloned()
            .collect()
    }

    pub fn patched(&self, spec: &Spec) -> Option<String> {
        let source = fs::read_to_string(&self.path).ok()?;
        let argument = self.argument;
        let props = source.get(argument.start as usize..argument.end as usize)?;
        let entries: Vec<String> = spec
            .iter()
            .map(|(key, literal)| format!("{}: {}", property_key(key), literal.text()))
            .collect();
        Some(format!(
            "{}{{ ...{props}, {} }}{}",
            &source[..argument.start as usize],
            entries.join(", "),
            &source[argument.end as usize..]
        ))
    }
}

pub(super) fn root_literals(element: &JSXElement<'_>) -> Spec {
    let mut literals: Spec = Vec::new();
    for attribute in &element.opening_element.attributes {
        let attribute = match attribute {
            JSXAttributeItem::SpreadAttribute(_) => {
                literals.clear();
                continue;
            }
            JSXAttributeItem::Attribute(attribute) => attribute,
        };
        let JSXAttributeName::Identifier(name) = &attribute.name else {
            continue;
        };
        let name = name.name.as_str();
        if name == "key" || name == "ref" {
            continue;
        }
        literals.retain(|(existing, _)| existing != name);
        let literal = match &attribute.value {
            None => Some(Literal::Bool(true)),
            Some(JSXAttributeValue::StringLiteral(literal)) if !literal.value.contains('&') => {
                Some(Literal::String(literal.value.to_string()))
            }
            Some(JSXAttributeValue::ExpressionContainer(container)) => container
                .expression
                .as_expression()
                .and_then(Literal::from_expression),
            _ => None,
        };
        if let Some(literal) = literal {
            literals.push((name.to_string(), literal));
        }
    }
    literals.sort_by(|a, b| a.0.cmp(&b.0));
    literals
}

pub(super) fn use_flow(loader: &MachineLoader, root: &Path, local: &str) -> Option<UseFlow> {
    let source = fs::read_to_string(root).ok()?;
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return None;
    }
    let program = &parsed.program;
    let imports = named_imports(program);
    let dir = root.parent()?;
    let arrow = component(program, local)?;
    let props = binding_name(&arrow.params.items.first()?.pattern)?;
    let ArrowFunctionBody::FunctionBody(body) = &arrow.body else {
        return None;
    };
    let Some(Statement::ReturnStatement(ret)) = body.statements.last() else {
        return None;
    };
    let (_, provider) = jsx_call(ret.argument.as_ref()?)?;
    let api = provider
        .properties
        .iter()
        .find_map(|property| match property {
            ObjectPropertyKind::ObjectProperty(property)
                if property.key.static_name().as_deref() == Some("value") =>
            {
                identifier_name(&property.value)
            }
            _ => None,
        })?;
    let mut flows: HashMap<&str, Keys> = HashMap::from([(props, Keys::Except(BTreeSet::new()))]);
    for statement in &body.statements {
        let Some((pattern, init)) = single_const(statement) else {
            continue;
        };
        if binding_name(pattern) == Some(api) {
            let Expression::CallExpression(call) = init else {
                return None;
            };
            let [Argument::Identifier(argument)] = call.arguments.as_slice() else {
                return None;
            };
            let keys = flows.get(argument.name.as_str())?.clone();
            let (from, imported) = imports.get(identifier_name(&call.callee)?)?;
            let path = PathBuf::from(resolve_import(loader, from, dir).ok()?);
            let (package, argument) = use_file(&path, imported)?;
            return Some(UseFlow {
                path,
                name: (*imported).to_string(),
                package,
                keys,
                argument,
            });
        }
        let BindingPattern::ArrayPattern(array) = pattern else {
            continue;
        };
        let Some((from, keys)) = splitter_call(loader, program, &imports, dir, init) else {
            continue;
        };
        let Some(keys_in) = flows.get(from).cloned() else {
            continue;
        };
        for (index, element) in array.elements.iter().enumerate().take(2) {
            let Some(element) = element else {
                continue;
            };
            let flowed = if index == 0 {
                keys_in.only(&keys)
            } else {
                keys_in.without(&keys)
            };
            match element {
                BindingPattern::BindingIdentifier(id) => {
                    flows.insert(id.name.as_str(), flowed);
                }
                BindingPattern::ObjectPattern(object) => {
                    let Some(rest) = &object.rest else {
                        continue;
                    };
                    let Some(named) = object
                        .properties
                        .iter()
                        .map(|property| property.key.static_name().map(|name| name.to_string()))
                        .collect::<Option<Vec<String>>>()
                    else {
                        continue;
                    };
                    if let Some(rest) = binding_name(&rest.argument) {
                        flows.insert(rest, flowed.without(&named));
                    }
                }
                _ => {}
            }
        }
    }
    None
}

fn splitter_call<'p>(
    loader: &MachineLoader,
    program: &Program<'_>,
    imports: &HashMap<&str, (&str, &str)>,
    dir: &Path,
    init: &'p Expression<'p>,
) -> Option<(&'p str, Vec<String>)> {
    let Expression::CallExpression(call) = init else {
        return None;
    };
    let splitter = identifier_name(&call.callee)?;
    match call.arguments.as_slice() {
        [Argument::Identifier(from), Argument::ArrayExpression(keys)]
            if created_splitter(program, imports, splitter) =>
        {
            Some((from.name.as_str(), string_keys(&keys.elements)?))
        }
        [Argument::Identifier(from)] => {
            let (source, imported) = imports.get(splitter)?;
            let path = resolve_import(loader, source, dir).ok()?;
            Some((
                from.name.as_str(),
                imported_splitter(Path::new(&path), imported)?,
            ))
        }
        _ => None,
    }
}

fn imported_splitter(path: &Path, name: &str) -> Option<Vec<String>> {
    let source = fs::read_to_string(path).ok()?;
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return None;
    }
    let program = &parsed.program;
    let imports = named_imports(program);
    let arrow = component(program, name)?;
    let [param] = arrow.params.items.as_slice() else {
        return None;
    };
    let param = binding_name(&param.pattern)?;
    if matches!(arrow.body, ArrowFunctionBody::FunctionBody(_)) {
        return None;
    }
    let Some(Expression::CallExpression(call)) = arrow
        .body
        .as_expression()
        .map(Expression::without_parentheses)
    else {
        return None;
    };
    let Expression::CallExpression(create) = &call.callee else {
        return None;
    };
    let created = create.arguments.is_empty()
        && identifier_name(&create.callee)
            .and_then(|callee| imports.get(callee))
            .is_some_and(|(_, imported)| *imported == "createSplitProps");
    match call.arguments.as_slice() {
        [Argument::Identifier(from), Argument::ArrayExpression(keys)]
            if created && from.name == param =>
        {
            string_keys(&keys.elements)
        }
        _ => None,
    }
}

fn string_keys(elements: &[ArrayExpressionElement<'_>]) -> Option<Vec<String>> {
    elements
        .iter()
        .map(|key| match key {
            ArrayExpressionElement::StringLiteral(key) => Some(key.value.to_string()),
            _ => None,
        })
        .collect()
}

fn use_file(path: &Path, name: &str) -> Option<(String, Span)> {
    let source = fs::read_to_string(path).ok()?;
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &source, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return None;
    }
    let program = &parsed.program;
    let imports = named_imports(program);
    let arrow = component(program, name)?;
    let [param] = arrow.params.items.as_slice() else {
        return None;
    };
    if param.initializer.is_some() || arrow.params.rest.is_some() {
        return None;
    }
    let param = binding_name(&param.pattern)?;
    let ArrowFunctionBody::FunctionBody(body) = &arrow.body else {
        return None;
    };
    let mut machine_props = None;
    for statement in &body.statements {
        let Some((pattern, init)) = single_const(statement) else {
            continue;
        };
        if let Expression::ObjectExpression(object) = init
            && let Some(ObjectPropertyKind::SpreadProperty(spread)) = object.properties.last()
            && identifier_name(&spread.argument) == Some(param)
        {
            machine_props = binding_name(pattern);
            continue;
        }
        let Expression::CallExpression(call) = init else {
            continue;
        };
        let used = identifier_name(&call.callee)
            .and_then(|callee| imports.get(callee))
            .is_some_and(|(from, imported)| *from == "@zag-js/react" && *imported == "useMachine");
        let (Some(binding), true) = (machine_props, used) else {
            continue;
        };
        let [
            Argument::StaticMemberExpression(machine),
            Argument::Identifier(argument),
        ] = call.arguments.as_slice()
        else {
            return None;
        };
        if machine.property.name != "machine" || argument.name != binding {
            return None;
        }
        let namespace = identifier_name(&machine.object)?;
        let package = namespace_source(program, namespace)?;
        return package
            .starts_with("@zag-js/")
            .then(|| (package.to_string(), argument.span));
    }
    None
}

fn namespace_source<'p>(program: &'p Program<'p>, namespace: &str) -> Option<&'p str> {
    program.body.iter().find_map(|statement| {
        let Statement::ImportDeclaration(declaration) = statement else {
            return None;
        };
        declaration
            .specifiers
            .iter()
            .flatten()
            .any(|specifier| {
                matches!(specifier, ImportDeclarationSpecifier::ImportNamespaceSpecifier(named) if named.local.name == namespace)
            })
            .then(|| declaration.source.value.as_str())
    })
}

pub(super) fn resolved_imports(
    loader: &MachineLoader,
    code: &str,
    path: &Path,
) -> Option<(String, String)> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return None;
    }
    let dir = path.parent()?;
    let mut edits = Vec::new();
    for statement in &parsed.program.body {
        let source = match statement {
            Statement::ImportDeclaration(declaration) => &declaration.source,
            Statement::ExportAllDeclaration(declaration) => &declaration.source,
            _ => continue,
        };
        if source.value.starts_with(HOOK_MODULE_PREFIX) {
            continue;
        }
        let resolved = resolve_import(loader, &source.value, dir).ok()?;
        if resolved != source.value.as_str() {
            edits.push(Edit {
                span: source.span(),
                text: js_string(&resolved),
            });
        }
    }
    Some(sourcemap::apply(code, path, &edits))
}
