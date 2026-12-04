use std::collections::{BTreeMap, BTreeSet, HashMap};

use oxc_allocator::Allocator;
use oxc_ast::ast::{
    Argument, BinaryExpression, BindingPattern, CallExpression, Expression, IdentifierReference,
    IfStatement, ObjectProperty, ObjectPropertyKind, ReturnStatement, Statement,
    StaticMemberExpression, SwitchStatement, VariableDeclarationKind, VariableDeclarator,
};
use oxc_ast_visit::{Visit, walk};
use oxc_codegen::{Codegen, CodegenOptions};
use oxc_parser::Parser;
use oxc_semantic::{Scoping, SemanticBuilder};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::operator::{BinaryOperator, LogicalOperator, UnaryOperator};
use oxc_syntax::symbol::SymbolId;

use super::sourcemap::Edit;
use crate::codegen::rewrite::js_string;

const MAX_PASSES: usize = 256;

pub type Spec = Vec<(String, Literal)>;

#[derive(Debug, Clone, PartialEq)]
pub enum Literal {
    Bool(bool),
    Null,
    Undefined,
    Number(f64, String),
    String(String),
}

impl Eq for Literal {}

impl Literal {
    pub fn text(&self) -> String {
        match self {
            Self::Bool(value) => value.to_string(),
            Self::Null => "null".to_string(),
            Self::Undefined => "void 0".to_string(),
            Self::Number(_, raw) => raw.clone(),
            Self::String(value) => js_string(value),
        }
    }

    pub fn from_expression(expression: &Expression<'_>) -> Option<Self> {
        match expression.without_parentheses() {
            Expression::BooleanLiteral(literal) => Some(Self::Bool(literal.value)),
            Expression::NullLiteral(_) => Some(Self::Null),
            Expression::NumericLiteral(literal) => Some(Self::Number(
                literal.value,
                literal
                    .raw
                    .map_or_else(|| literal.value.to_string(), |raw| raw.to_string()),
            )),
            Expression::StringLiteral(literal) => Some(Self::String(literal.value.to_string())),
            _ => None,
        }
    }

    fn truthy(&self) -> bool {
        match self {
            Self::Bool(value) => *value,
            Self::Null | Self::Undefined => false,
            Self::Number(value, _) => *value != 0.0 && !value.is_nan(),
            Self::String(value) => !value.is_empty(),
        }
    }

    fn nullish(&self) -> bool {
        matches!(self, Self::Null | Self::Undefined)
    }

    fn strict_equals(&self, other: &Self) -> bool {
        match (self, other) {
            (Self::Bool(a), Self::Bool(b)) => a == b,
            (Self::Null, Self::Null) | (Self::Undefined, Self::Undefined) => true,
            (Self::Number(a, _), Self::Number(b, _)) => a == b,
            (Self::String(a), Self::String(b)) => a == b,
            _ => false,
        }
    }

    fn loose_equals(&self, other: &Self) -> Option<bool> {
        match (self.nullish(), other.nullish()) {
            (true, true) => Some(true),
            (true, false) | (false, true) => Some(false),
            _ if std::mem::discriminant(self) == std::mem::discriminant(other) => {
                Some(self.strict_equals(other))
            }
            _ => None,
        }
    }
}

pub struct PropNames<'n> {
    pub props: &'n str,
    pub props_ref: &'n str,
    pub events: Option<EventNames<'n>>,
}

pub struct EventNames<'n> {
    pub send: &'n str,
    pub transition: &'n str,
}

pub fn relevant(code: &str, names: &PropNames<'_>, candidates: &Spec) -> Result<Spec, String> {
    let mut relevant = Vec::new();
    let base = run(code, names, &Vec::new(), true)?;
    for (key, literal) in candidates {
        let single = vec![(key.clone(), literal.clone())];
        let substituted = run(&base, names, &single, false)?;
        let folded = run(code, names, &single, true)?;
        if substituted != folded {
            relevant.push((key.clone(), literal.clone()));
        }
    }
    Ok(relevant)
}

pub fn specialise(code: &str, names: &PropNames<'_>, spec: &Spec) -> Result<String, String> {
    run(code, names, spec, true)
}

pub fn minified_len(code: &str) -> Result<usize, String> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::mjs()).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(format!("hook does not parse: {error}"));
    }
    Ok(Codegen::new()
        .with_options(CodegenOptions::minify())
        .build(&parsed.program)
        .code
        .len())
}

fn run(code: &str, names: &PropNames<'_>, spec: &Spec, fold: bool) -> Result<String, String> {
    let literals: HashMap<&str, &Literal> = spec
        .iter()
        .map(|(key, literal)| (key.as_str(), literal))
        .collect();
    let mut code = code.to_string();
    for _ in 0..MAX_PASSES {
        let mut edits = pass(&code, names, &literals, fold)?;
        if edits.is_empty()
            && fold
            && let Some(events) = &names.events
        {
            edits = unsent_events(&code, events)?;
        }
        if edits.is_empty() {
            return format(&code);
        }
        code = apply(&code, edits);
    }
    Err("literal-prop specialisation did not converge".to_string())
}

fn pass(
    code: &str,
    names: &PropNames<'_>,
    literals: &HashMap<&str, &Literal>,
    fold: bool,
) -> Result<Vec<Edit>, String> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::mjs()).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(format!("specialised hook does not parse: {error}"));
    }
    let semantic = SemanticBuilder::new().build(&parsed.program).semantic;
    let scoping = semantic.scoping();
    let mut folder = Folder {
        source: code,
        scoping,
        names,
        literals,
        fold,
        constants: BTreeMap::new(),
        guards: BTreeMap::new(),
        edits: Vec::new(),
    };
    if fold {
        let mut collector = Constants {
            scoping,
            constants: &mut folder.constants,
            guards: &mut folder.guards,
        };
        collector.visit_program(&parsed.program);
    }
    folder.visit_program(&parsed.program);
    Ok(folder.edits)
}

fn apply(code: &str, mut edits: Vec<Edit>) -> String {
    edits.sort_by(|a, b| {
        a.span
            .start
            .cmp(&b.span.start)
            .then(b.span.end.cmp(&a.span.end))
    });
    let mut out = String::with_capacity(code.len());
    let mut cursor = 0;
    for edit in edits {
        let (start, end) = (edit.span.start as usize, edit.span.end as usize);
        if start < cursor {
            continue;
        }
        out.push_str(&code[cursor..start]);
        out.push_str(&edit.text);
        cursor = end;
    }
    out.push_str(&code[cursor..]);
    out
}

fn format(code: &str) -> Result<String, String> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::mjs()).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(format!("specialised hook does not parse: {error}"));
    }
    Ok(Codegen::new().build(&parsed.program).code)
}

struct Constants<'c> {
    scoping: &'c Scoping,
    constants: &'c mut BTreeMap<SymbolId, Literal>,
    guards: &'c mut BTreeMap<SymbolId, Literal>,
}

impl<'a> Visit<'a> for Constants<'_> {
    fn visit_variable_declaration(&mut self, declaration: &oxc_ast::ast::VariableDeclaration<'a>) {
        if declaration.kind == VariableDeclarationKind::Const {
            for declarator in &declaration.declarations {
                let (BindingPattern::BindingIdentifier(id), Some(init)) =
                    (&declarator.id, &declarator.init)
                else {
                    continue;
                };
                let symbol = id.symbol_id();
                if self.scoping.symbol_scope_id(symbol) == self.scoping.root_scope_id() {
                    continue;
                }
                if let Some(literal) = propagated(init) {
                    self.constants.insert(symbol, literal);
                } else if let Expression::ArrowFunctionExpression(arrow) =
                    init.without_parentheses()
                    && arrow.params.items.is_empty()
                    && arrow.params.rest.is_none()
                    && !arrow.r#async
                    && let Some(literal) = arrow.get_expression().and_then(Literal::from_expression)
                {
                    self.guards.insert(symbol, literal);
                }
            }
        }
        walk::walk_variable_declaration(self, declaration);
    }
}

fn propagated(init: &Expression<'_>) -> Option<Literal> {
    match literal_value(init)? {
        literal @ (Literal::Bool(_) | Literal::Null | Literal::Undefined) => Some(literal),
        _ => None,
    }
}

fn literal_value(expression: &Expression<'_>) -> Option<Literal> {
    match expression.without_parentheses() {
        Expression::UnaryExpression(unary)
            if unary.operator == UnaryOperator::Void
                && Literal::from_expression(&unary.argument).is_some() =>
        {
            Some(Literal::Undefined)
        }
        expression => Literal::from_expression(expression),
    }
}

enum Folded {
    Literal(Literal),
    Expression(Span),
}

struct Folder<'f> {
    source: &'f str,
    scoping: &'f Scoping,
    names: &'f PropNames<'f>,
    literals: &'f HashMap<&'f str, &'f Literal>,
    fold: bool,
    constants: BTreeMap<SymbolId, Literal>,
    guards: BTreeMap<SymbolId, Literal>,
    edits: Vec<Edit>,
}

impl Folder<'_> {
    fn text(&self, span: Span) -> &str {
        &self.source[span.start as usize..span.end as usize]
    }

    fn edit(&mut self, span: Span, text: String) {
        self.edits.push(Edit { span, text });
    }

    fn symbol(&self, id: &IdentifierReference<'_>) -> Option<SymbolId> {
        self.scoping.get_reference(id.reference_id()).symbol_id()
    }

    fn is_named(&self, expression: &Expression<'_>, name: &str) -> bool {
        matches!(expression, Expression::Identifier(id) if id.name == name && self.symbol(id).is_some())
    }

    fn prop_read(&self, member: &StaticMemberExpression<'_>) -> Option<Literal> {
        let key = member.property.name.as_str();
        let literal = self.literals.get(key)?;
        let object = member.object.without_parentheses();
        let matches = self.is_named(object, self.names.props)
            || matches!(
                object,
                Expression::StaticMemberExpression(inner)
                    if inner.property.name == "current"
                        && self.is_named(inner.object.without_parentheses(), self.names.props_ref)
            );
        matches.then(|| (*literal).clone())
    }

    fn is_undefined(&self, expression: &Expression<'_>) -> bool {
        matches!(expression, Expression::Identifier(id) if id.name == "undefined" && self.symbol(id).is_none())
    }

    fn value(&self, expression: &Expression<'_>) -> Option<Literal> {
        let expression = expression.without_parentheses();
        if let Some(literal) = literal_value(expression) {
            return Some(literal);
        }
        if self.is_undefined(expression) {
            return Some(Literal::Undefined);
        }
        match expression {
            Expression::StaticMemberExpression(member) => self.prop_read(member),
            Expression::Identifier(id) if self.fold => self
                .symbol(id)
                .and_then(|symbol| self.constants.get(&symbol).cloned()),
            _ if !self.fold => None,
            Expression::UnaryExpression(unary) if unary.operator == UnaryOperator::LogicalNot => {
                self.value(&unary.argument)
                    .map(|literal| Literal::Bool(!literal.truthy()))
            }
            Expression::BinaryExpression(binary) => self.binary(binary),
            Expression::CallExpression(call) => self.guard_call(call),
            _ => None,
        }
    }

    fn binary(&self, binary: &BinaryExpression<'_>) -> Option<Literal> {
        let left = self.value(&binary.left)?;
        let right = self.value(&binary.right)?;
        let result = match binary.operator {
            BinaryOperator::StrictEquality => left.strict_equals(&right),
            BinaryOperator::StrictInequality => !left.strict_equals(&right),
            BinaryOperator::Equality => left.loose_equals(&right)?,
            BinaryOperator::Inequality => !left.loose_equals(&right)?,
            _ => return None,
        };
        Some(Literal::Bool(result))
    }

    fn guard_call(&self, call: &CallExpression<'_>) -> Option<Literal> {
        if !call.arguments.is_empty() || call.optional {
            return None;
        }
        let Expression::Identifier(id) = call.callee.without_parentheses() else {
            return None;
        };
        self.symbol(id)
            .and_then(|symbol| self.guards.get(&symbol).cloned())
    }

    fn folded(&self, expression: &Expression<'_>) -> Option<Folded> {
        let inner = expression.without_parentheses();
        if literal_value(inner).is_some() || self.is_undefined(inner) {
            return None;
        }
        if let Some(literal) = self.value(inner) {
            return Some(Folded::Literal(literal));
        }
        if !self.fold {
            return None;
        }
        match inner {
            Expression::LogicalExpression(logical) => {
                let left = self.value(&logical.left)?;
                let keep_left = match logical.operator {
                    LogicalOperator::And => !left.truthy(),
                    LogicalOperator::Or => left.truthy(),
                    LogicalOperator::Coalesce => !left.nullish(),
                };
                Some(if keep_left {
                    Folded::Literal(left)
                } else {
                    Folded::Expression(logical.right.span())
                })
            }
            Expression::ConditionalExpression(conditional) => {
                let test = self.value(&conditional.test)?;
                Some(Folded::Expression(if test.truthy() {
                    conditional.consequent.span()
                } else {
                    conditional.alternate.span()
                }))
            }
            _ => None,
        }
    }

    fn folded_text(&self, folded: &Folded) -> String {
        match folded {
            Folded::Literal(literal) => literal.text(),
            Folded::Expression(span) => format!("({})", self.text(*span)),
        }
    }

    fn fold_if(&self, statement: &IfStatement<'_>, in_list: bool) -> Option<String> {
        if !self.fold {
            return None;
        }
        let test = self.value(&statement.test)?;
        let branch = if test.truthy() {
            Some(&statement.consequent)
        } else {
            statement.alternate.as_ref()
        };
        Some(match branch {
            Some(branch) if in_list => self.unwrapped(branch),
            Some(branch) => self.text(branch.span()).to_string(),
            None if in_list => String::new(),
            None => "{}".to_string(),
        })
    }

    fn unwrapped(&self, statement: &Statement<'_>) -> String {
        match statement {
            Statement::BlockStatement(block) if !block.body.iter().any(declares_lexically) => {
                match (block.body.first(), block.body.last()) {
                    (Some(first), Some(last)) => self
                        .text(Span::new(first.span().start, last.span().end))
                        .to_string(),
                    _ => String::new(),
                }
            }
            statement => self.text(statement.span()).to_string(),
        }
    }

    fn unused(&self, statement: &Statement<'_>) -> bool {
        match statement {
            Statement::VariableDeclaration(declaration) => {
                let [declarator] = declaration.declarations.as_slice() else {
                    return false;
                };
                let BindingPattern::BindingIdentifier(id) = &declarator.id else {
                    return false;
                };
                declaration.kind == VariableDeclarationKind::Const
                    && declarator.init.as_ref().is_some_and(pure)
                    && self.local_unreferenced(id.symbol_id())
            }
            Statement::FunctionDeclaration(function) => function
                .id
                .as_ref()
                .is_some_and(|id| self.local_unreferenced(id.symbol_id())),
            _ => false,
        }
    }

    fn local_unreferenced(&self, symbol: SymbolId) -> bool {
        self.scoping.symbol_scope_id(symbol) != self.scoping.root_scope_id()
            && self.scoping.get_resolved_reference_ids(symbol).is_empty()
    }
}

fn pure(init: &Expression<'_>) -> bool {
    matches!(
        init.without_parentheses(),
        Expression::ArrowFunctionExpression(_)
            | Expression::FunctionExpression(_)
            | Expression::Identifier(_)
    ) || literal_value(init).is_some()
}

fn declares_lexically(statement: &Statement<'_>) -> bool {
    match statement {
        Statement::VariableDeclaration(declaration) => declaration.kind.is_lexical(),
        Statement::FunctionDeclaration(_) | Statement::ClassDeclaration(_) => true,
        _ => false,
    }
}

fn hoisted(statement: &Statement<'_>) -> bool {
    match statement {
        Statement::FunctionDeclaration(_) => true,
        Statement::VariableDeclaration(declaration) => {
            declaration.kind == VariableDeclarationKind::Var
        }
        _ => false,
    }
}

impl<'a> Visit<'a> for Folder<'_> {
    fn visit_expression(&mut self, expression: &Expression<'a>) {
        if let Some(folded) = self.folded(expression) {
            let text = self.folded_text(&folded);
            self.edit(expression.span(), text);
            return;
        }
        walk::walk_expression(self, expression);
    }

    fn visit_object_property(&mut self, property: &ObjectProperty<'a>) {
        if property.shorthand
            && let Some(folded) = self.folded(&property.value)
        {
            let text = format!(
                "{}: {}",
                self.text(property.key.span()),
                self.folded_text(&folded)
            );
            self.edit(property.span, text);
            return;
        }
        walk::walk_object_property(self, property);
    }

    fn visit_if_statement(&mut self, statement: &IfStatement<'a>) {
        if let Some(text) = self.fold_if(statement, false) {
            self.edit(statement.span, text);
            return;
        }
        walk::walk_if_statement(self, statement);
    }

    fn visit_statements(&mut self, statements: &oxc_allocator::Vec<'a, Statement<'a>>) {
        let mut jumped = false;
        for statement in statements {
            if jumped {
                if !hoisted(statement) {
                    self.edit(statement.span(), String::new());
                }
                continue;
            }
            if self.fold {
                if let Statement::IfStatement(if_statement) = statement
                    && let Some(text) = self.fold_if(if_statement, true)
                {
                    self.edit(statement.span(), text);
                    continue;
                }
                if self.unused(statement) {
                    self.edit(statement.span(), String::new());
                    continue;
                }
                jumped = statement.is_jump_statement();
            }
            self.visit_statement(statement);
        }
    }
}

fn unsent_events(code: &str, names: &EventNames<'_>) -> Result<Vec<Edit>, String> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, code, SourceType::mjs()).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(format!("specialised hook does not parse: {error}"));
    }
    let semantic = SemanticBuilder::new().build(&parsed.program).semantic;
    let scoping = semantic.scoping();
    let mut senders = Senders {
        scoping,
        send: names.send,
        types: BTreeSet::new(),
        dynamic: false,
    };
    senders.visit_program(&parsed.program);
    if senders.dynamic {
        return Ok(Vec::new());
    }
    let mut cases = UnsentCases {
        scoping,
        transition: names.transition,
        sent: &senders.types,
        event: None,
        edits: Vec::new(),
    };
    cases.visit_program(&parsed.program);
    Ok(cases.edits)
}

struct Senders<'s> {
    scoping: &'s Scoping,
    send: &'s str,
    types: BTreeSet<String>,
    dynamic: bool,
}

impl Senders<'_> {
    fn is_send(&self, expression: &Expression<'_>) -> bool {
        matches!(
            expression.without_parentheses(),
            Expression::Identifier(id)
                if id.name == self.send
                    && self.scoping.get_reference(id.reference_id()).symbol_id().is_some()
        )
    }

    fn event_types(&mut self, arguments: &[Argument<'_>]) -> Option<()> {
        let [Argument::ObjectExpression(event)] = arguments else {
            return None;
        };
        let mut found = None;
        for property in &event.properties {
            let ObjectPropertyKind::ObjectProperty(property) = property else {
                return None;
            };
            if property.computed {
                return None;
            }
            if property.key.static_name().as_deref() == Some("type") {
                found = Some(&property.value);
            }
        }
        self.collect(found?)
    }

    fn collect(&mut self, value: &Expression<'_>) -> Option<()> {
        match value.without_parentheses() {
            Expression::StringLiteral(literal) => {
                self.types.insert(literal.value.to_string());
                Some(())
            }
            Expression::ConditionalExpression(conditional) => {
                self.collect(&conditional.consequent)?;
                self.collect(&conditional.alternate)
            }
            _ => None,
        }
    }
}

impl<'a> Visit<'a> for Senders<'_> {
    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if self.is_send(&call.callee) {
            if self.event_types(&call.arguments).is_none() {
                self.dynamic = true;
            }
            for argument in &call.arguments {
                self.visit_argument(argument);
            }
            return;
        }
        walk::walk_call_expression(self, call);
    }

    fn visit_return_statement(&mut self, statement: &ReturnStatement<'a>) {
        if let Some(Expression::ArrayExpression(array)) = &statement.argument {
            for element in &array.elements {
                if !element
                    .as_expression()
                    .is_some_and(|expression| self.is_send(expression))
                {
                    self.visit_array_expression_element(element);
                }
            }
            return;
        }
        walk::walk_return_statement(self, statement);
    }

    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        if id.name == self.send
            && self
                .scoping
                .get_reference(id.reference_id())
                .symbol_id()
                .is_some()
        {
            self.dynamic = true;
        }
    }
}

struct UnsentCases<'u> {
    scoping: &'u Scoping,
    transition: &'u str,
    sent: &'u BTreeSet<String>,
    event: Option<SymbolId>,
    edits: Vec<Edit>,
}

impl<'a> Visit<'a> for UnsentCases<'_> {
    fn visit_variable_declarator(&mut self, declarator: &VariableDeclarator<'a>) {
        if let (
            BindingPattern::BindingIdentifier(id),
            Some(Expression::ArrowFunctionExpression(arrow)),
        ) = (&declarator.id, &declarator.init)
            && id.name == self.transition
            && let [param] = arrow.params.items.as_slice()
            && let BindingPattern::BindingIdentifier(event) = &param.pattern
        {
            let outer = self.event.replace(event.symbol_id());
            walk::walk_variable_declarator(self, declarator);
            self.event = outer;
            return;
        }
        walk::walk_variable_declarator(self, declarator);
    }

    fn visit_switch_statement(&mut self, statement: &SwitchStatement<'a>) {
        let on_event_type = matches!(
            &statement.discriminant,
            Expression::StaticMemberExpression(member)
                if member.property.name == "type"
                    && matches!(
                        &member.object,
                        Expression::Identifier(id)
                            if self.event.is_some()
                                && self.scoping.get_reference(id.reference_id()).symbol_id() == self.event
                    )
        );
        if on_event_type {
            for case in &statement.cases {
                if let Some(Expression::StringLiteral(event)) = &case.test
                    && !self.sent.contains(event.value.as_str())
                {
                    self.edits.push(Edit {
                        span: case.span,
                        text: String::new(),
                    });
                }
            }
        }
        walk::walk_switch_statement(self, statement);
    }
}
