use std::collections::{BTreeSet, HashMap, HashSet};

use oxc_allocator::Allocator;
use oxc_ast::ast::{
    ArrowFunctionBody, ArrowFunctionExpression, AssignmentExpression,
    AssignmentTargetPropertyIdentifier, BindingIdentifier, BindingProperty, Declaration,
    Expression, FormalParameters, Function, FunctionBody, IdentifierReference, ObjectExpression,
    ObjectProperty, ObjectPropertyKind, PropertyKind, ReturnStatement, Statement, Super,
    ThisExpression, UnaryExpression, UpdateExpression,
};
use oxc_ast_visit::Visit;
use oxc_parser::Parser;
use oxc_semantic::{Scoping, SemanticBuilder};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::operator::UnaryOperator;
use oxc_syntax::scope::{ScopeFlags, ScopeId};
use oxc_syntax::symbol::SymbolId;

use crate::codegen::GeneratedHook;
use crate::codegen::names::Names;

#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) enum Piece {
    Text(String),
    Local(String),
    Module(String),
    Inner(String),
    Normalize,
    Key(String),
}

#[derive(Debug, Clone, Default)]
pub(super) struct Template {
    pieces: Vec<Piece>,
    globals: BTreeSet<String>,
    mutates: bool,
}

impl Template {
    fn needs(&self) -> impl Iterator<Item = &Piece> {
        self.pieces
            .iter()
            .filter(|piece| !matches!(piece, Piece::Text(_) | Piece::Key(_)))
    }
}

#[derive(Debug, Clone)]
pub(super) struct Param {
    pattern: Template,
    default: Option<Template>,
}

#[derive(Debug, Clone)]
pub(super) struct Method {
    params: Vec<Param>,
    body: Template,
    expression: Option<Template>,
}

#[derive(Debug, Clone)]
pub(super) enum Member {
    Field(Template),
    Method(Method),
    Unsupported(String),
}

#[derive(Debug, Clone)]
pub(super) struct InlineApi {
    members: HashMap<String, Member>,
}

#[derive(Debug, Clone)]
pub(super) struct InlineHook {
    pub hook: GeneratedHook,
    pub api: InlineApi,
}

pub(super) enum Use {
    Value,
    Call(Vec<String>),
}

pub(super) struct Renderer<'n> {
    pub names: &'n mut Names,
    pub inner: &'n mut HashMap<String, String>,
    pub locals: &'n mut Vec<(String, String)>,
    pub modules: &'n mut Vec<(String, String)>,
    pub normalize: &'n str,
}

impl Renderer<'_> {
    fn piece(&mut self, piece: &Piece) -> String {
        match piece {
            Piece::Text(text) | Piece::Key(text) => text.clone(),
            Piece::Normalize => self.normalize.to_string(),
            Piece::Local(field) => fresh_entry(self.names, self.locals, field),
            Piece::Module(name) => fresh_entry(self.names, self.modules, name),
            Piece::Inner(name) => {
                if let Some(local) = self.inner.get(name) {
                    return local.clone();
                }
                let local = self.names.fresh(name);
                self.inner.insert(name.clone(), local.clone());
                local
            }
        }
    }

    fn template(&mut self, template: &Template) -> String {
        let mut out = String::new();
        let mut key = None;
        for piece in &template.pieces {
            if let Piece::Key(name) = piece {
                key = Some(name);
                continue;
            }
            let text = self.piece(piece);
            if let Some(name) = key.take()
                && *name != text
            {
                out.push_str(&format!("{name}: "));
            }
            out.push_str(&text);
        }
        out
    }

    pub fn render(&mut self, member: &Member, usage: &Use) -> String {
        match (member, usage) {
            (Member::Field(template), Use::Value) => self.template(template),
            (Member::Field(template), Use::Call(args)) => {
                format!("{}({})", self.template(template), args.join(", "))
            }
            (Member::Method(method), Use::Value) => {
                let params: Vec<String> = method
                    .params
                    .iter()
                    .map(|param| {
                        let pattern = self.template(&param.pattern);
                        match &param.default {
                            Some(default) => format!("{pattern} = {}", self.template(default)),
                            None => pattern,
                        }
                    })
                    .collect();
                let body = self.body(method);
                format!("(({}) => {{\n{body}\n}})", params.join(", "))
            }
            (Member::Method(method), Use::Call(args)) => {
                if let (true, true, Some(expression)) = (
                    method.params.is_empty(),
                    args.is_empty(),
                    &method.expression,
                ) {
                    return format!("({})", self.template(expression));
                }
                let mut out = String::from("(() => {\n");
                for (index, param) in method.params.iter().enumerate() {
                    let pattern = self.template(&param.pattern);
                    let value = match (args.get(index), &param.default) {
                        (Some(argument), Some(default)) => {
                            let temp = self.names.fresh("arg");
                            out.push_str(&format!("const {temp} = {argument};\n"));
                            format!("{temp} === undefined ? {} : {temp}", self.template(default))
                        }
                        (None, Some(default)) => self.template(default),
                        (Some(argument), None) => argument.clone(),
                        (None, None) => "undefined".to_string(),
                    };
                    out.push_str(&format!("const {pattern} = {value};\n"));
                }
                out.push_str(&self.body(method));
                out.push_str("\n})()");
                out
            }
            (Member::Unsupported(_), _) => String::new(),
        }
    }

    fn body(&mut self, method: &Method) -> String {
        match &method.expression {
            Some(expression) if method.body.pieces.is_empty() => {
                format!("return ({});", self.template(expression))
            }
            _ => self.template(&method.body),
        }
    }
}

fn fresh_entry(names: &mut Names, entries: &mut Vec<(String, String)>, key: &str) -> String {
    if let Some((_, local)) = entries.iter().find(|(existing, _)| existing == key) {
        return local.clone();
    }
    let local = names.fresh(key);
    entries.push((key.to_string(), local.clone()));
    local
}

impl Member {
    fn mutates(&self) -> bool {
        match self {
            Self::Field(template) => template.mutates,
            Self::Method(method) => method.templates().any(|template| template.mutates),
            Self::Unsupported(_) => false,
        }
    }
}

impl Method {
    fn templates(&self) -> impl Iterator<Item = &Template> {
        self.params
            .iter()
            .flat_map(|param| std::iter::once(&param.pattern).chain(param.default.as_ref()))
            .chain([&self.body])
            .chain(self.expression.as_ref())
    }
}

impl InlineApi {
    pub fn member(&self, name: &str) -> Result<&Member, String> {
        match self.members.get(name) {
            Some(Member::Unsupported(reason)) => Err(format!("api.{name} {reason}")),
            Some(member) => Ok(member),
            None => Err(format!("api.{name} is not a member of the connect result")),
        }
    }

    pub fn check(&self, name: &str, usage: &Use) -> Result<(), String> {
        let member = self.member(name)?;
        if let (Member::Method(method), Use::Call(args)) = (member, usage)
            && args.len() > method.params.len()
        {
            return Err(format!(
                "api.{name}() is called with more arguments than it declares"
            ));
        }
        Ok(())
    }

    pub fn globals(&self, name: &str) -> BTreeSet<String> {
        let mut globals = BTreeSet::new();
        match self.members.get(name) {
            Some(Member::Field(template)) => globals.extend(template.globals.iter().cloned()),
            Some(Member::Method(method)) => {
                for template in method.templates() {
                    globals.extend(template.globals.iter().cloned());
                }
            }
            _ => {}
        }
        globals
    }

    pub fn all_globals(&self) -> BTreeSet<String> {
        self.members
            .keys()
            .flat_map(|name| self.globals(name))
            .collect()
    }
}

pub(super) fn prepare(hook: &GeneratedHook) -> Result<InlineHook, String> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, &hook.code, SourceType::mjs()).parse();
    if !parsed.diagnostics.is_empty() {
        return Err("the generated hook does not parse".to_string());
    }
    let program = &parsed.program;
    let semantic = SemanticBuilder::new().build(program).semantic;
    let scoping = semantic.scoping();
    let function = program
        .body
        .iter()
        .find_map(|statement| match statement {
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::FunctionDeclaration(function)
                    if function
                        .id
                        .as_ref()
                        .is_some_and(|id| id.name == hook.name.as_str()) =>
                {
                    Some(function)
                }
                _ => None,
            },
            _ => None,
        })
        .ok_or_else(|| format!("the generated code does not export {}", hook.name))?;
    let body = function
        .body
        .as_deref()
        .ok_or("the generated hook has no body")?;
    let (last, rest) = body
        .statements
        .split_last()
        .ok_or("the generated hook has an empty body")?;
    let mut returns = ReturnCounter::default();
    for statement in rest {
        returns.visit_statement(statement);
    }
    if returns.count > 0 {
        return Err("the connect returns early".to_string());
    }
    let object = match last {
        Statement::ReturnStatement(statement) => match &statement.argument {
            Some(Expression::ObjectExpression(object)) => object,
            _ => return Err("the connect does not return an object literal".to_string()),
        },
        _ => return Err("the connect does not end with a return".to_string()),
    };
    let normalize = match function.params.items.get(1).map(|param| &param.pattern) {
        Some(oxc_ast::ast::BindingPattern::BindingIdentifier(id)) => Some(id.symbol_id()),
        _ => None,
    };
    let context = Context {
        source: &hook.code,
        scoping,
        hook_scope: function.scope_id(),
        normalize,
    };
    let mut field_names = Names::new(
        scoping
            .symbol_ids()
            .map(|symbol| scoping.symbol_name(symbol).to_string()),
    );
    let mut computed: Vec<(String, String)> = Vec::new();
    let members = context.members(object, &mut field_names, &mut computed)?;
    let api = InlineApi { members };

    let mut locals: Vec<String> = Vec::new();
    let mut modules: Vec<String> = Vec::new();
    for member in api.members.values() {
        let templates: Vec<&Template> = match member {
            Member::Field(template) => vec![template],
            Member::Method(method) => method.templates().collect(),
            Member::Unsupported(_) => Vec::new(),
        };
        for piece in templates.iter().flat_map(|template| template.needs()) {
            match piece {
                Piece::Local(name) if !locals.contains(name) => locals.push(name.clone()),
                Piece::Module(name) if !modules.contains(name) => modules.push(name.clone()),
                _ => {}
            }
        }
    }
    locals.sort();
    modules.sort();
    let computed_names: HashSet<&str> = computed.iter().map(|(name, _)| name.as_str()).collect();
    let mut fields: Vec<String> = locals
        .iter()
        .filter(|name| !computed_names.contains(name.as_str()))
        .cloned()
        .collect();
    fields.extend(computed.iter().map(|(_, text)| text.clone()));
    let mut code = String::with_capacity(hook.code.len());
    code.push_str(&hook.code[..last.span().start as usize]);
    code.push_str(&format!("return {{ {} }};", fields.join(", ")));
    code.push_str(&hook.code[last.span().end as usize..]);
    if !modules.is_empty() {
        code.push_str(&format!("export {{ {} }};\n", modules.join(", ")));
    }
    Ok(InlineHook {
        hook: GeneratedHook {
            name: hook.name.clone(),
            code,
        },
        api,
    })
}

struct Context<'s> {
    source: &'s str,
    scoping: &'s Scoping,
    hook_scope: ScopeId,
    normalize: Option<SymbolId>,
}

impl Context<'_> {
    fn members(
        &self,
        object: &ObjectExpression<'_>,
        field_names: &mut Names,
        computed: &mut Vec<(String, String)>,
    ) -> Result<HashMap<String, Member>, String> {
        let mut members = HashMap::new();
        for property in &object.properties {
            let ObjectPropertyKind::ObjectProperty(property) = property else {
                return Err("the connect result has a spread".to_string());
            };
            if property.computed {
                return Err("the connect result has a computed key".to_string());
            }
            let Some(key) = property.key.static_name() else {
                return Err("the connect result has a computed key".to_string());
            };
            let member = self.member(property, &key, field_names, computed);
            members.insert(key.to_string(), member);
        }
        Ok(members)
    }

    fn member(
        &self,
        property: &ObjectProperty<'_>,
        key: &str,
        field_names: &mut Names,
        computed: &mut Vec<(String, String)>,
    ) -> Member {
        if property.kind != PropertyKind::Init {
            return Member::Unsupported("is an accessor".to_string());
        }
        let value = property.value.without_parentheses();
        let result = match value {
            Expression::FunctionExpression(function) => self.function(function).map(Some),
            Expression::ArrowFunctionExpression(arrow) => self.arrow(arrow).map(Some),
            Expression::Identifier(_) => self
                .template(value.span(), value.span(), |visitor| {
                    visitor.visit_expression(value);
                })
                .map(|template| Some(Member::Field(template))),
            _ => Ok(None),
        };
        match result {
            Ok(Some(member)) if !member.mutates() => member,
            Ok(_) => {
                let name = field_names.fresh(&format!("api${key}"));
                let rest =
                    &self.source[property.key.span().end as usize..property.span.end as usize];
                computed.push((name.clone(), format!("{name}{rest}")));
                Member::Field(Template {
                    pieces: vec![Piece::Local(name)],
                    ..Template::default()
                })
            }
            Err(reason) => Member::Unsupported(reason),
        }
    }

    fn function(&self, function: &Function<'_>) -> Result<Member, String> {
        if function.r#async || function.generator {
            return Err("is async or a generator".to_string());
        }
        let body = function.body.as_deref().ok_or("has no body")?;
        let params = self.params(&function.params, function.span)?;
        let (body, expression) = self.function_body(body, function.span)?;
        Ok(Member::Method(Method {
            params,
            body,
            expression,
        }))
    }

    fn arrow(&self, arrow: &ArrowFunctionExpression<'_>) -> Result<Member, String> {
        if arrow.r#async {
            return Err("is async".to_string());
        }
        let params = self.params(&arrow.params, arrow.span)?;
        if let Some(expression) = arrow.get_expression() {
            let expression = self.template(expression.span(), arrow.span, |visitor| {
                visitor.visit_expression(expression);
            })?;
            return Ok(Member::Method(Method {
                params,
                body: Template::default(),
                expression: Some(expression),
            }));
        }
        let ArrowFunctionBody::FunctionBody(body) = &arrow.body else {
            return Err("has an unexpected arrow body".to_string());
        };
        let (body, expression) = self.function_body(body, arrow.span)?;
        Ok(Member::Method(Method {
            params,
            body,
            expression,
        }))
    }

    fn params(&self, params: &FormalParameters<'_>, member: Span) -> Result<Vec<Param>, String> {
        if params.rest.is_some() {
            return Err("has a rest parameter".to_string());
        }
        params
            .items
            .iter()
            .map(|param| {
                let pattern = self.template(param.pattern.span(), member, |visitor| {
                    visitor.visit_binding_pattern(&param.pattern);
                })?;
                let default = match &param.initializer {
                    Some(initializer) => {
                        Some(self.template(initializer.span(), member, |visitor| {
                            visitor.visit_expression(initializer);
                        })?)
                    }
                    None => None,
                };
                Ok(Param { pattern, default })
            })
            .collect()
    }

    fn function_body(
        &self,
        body: &FunctionBody<'_>,
        member: Span,
    ) -> Result<(Template, Option<Template>), String> {
        if !body.directives.is_empty() {
            return Err("has a directive".to_string());
        }
        let inner = Span::new(body.span.start + 1, body.span.end - 1);
        let template = self.template(inner, member, |visitor| visitor.visit_function_body(body))?;
        let expression = match body.statements.as_slice() {
            [Statement::ReturnStatement(statement)] => match &statement.argument {
                Some(argument) => Some(self.template(argument.span(), member, |visitor| {
                    visitor.visit_expression(argument);
                })?),
                None => None,
            },
            _ => None,
        };
        Ok((template, expression))
    }

    fn template(
        &self,
        span: Span,
        member: Span,
        visit: impl FnOnce(&mut Collector<'_>),
    ) -> Result<Template, String> {
        let mut collector = Collector {
            context: self,
            member,
            edits: Vec::new(),
            globals: BTreeSet::new(),
            mutates: false,
            shorthand: HashMap::new(),
            error: None,
        };
        visit(&mut collector);
        if let Some(error) = collector.error {
            return Err(error);
        }
        let mut edits = collector.edits;
        edits.sort_by_key(|(span, _, _)| span.start);
        let mut pieces = Vec::new();
        let mut offset = span.start as usize;
        for (edit, key, piece) in edits {
            let text = &self.source[offset..edit.start as usize];
            if !text.is_empty() {
                pieces.push(Piece::Text(text.to_string()));
            }
            pieces.extend(key.map(Piece::Key));
            pieces.push(piece);
            offset = edit.end as usize;
        }
        let tail = &self.source[offset..span.end as usize];
        if !tail.is_empty() {
            pieces.push(Piece::Text(tail.to_string()));
        }
        Ok(Template {
            pieces,
            globals: collector.globals,
            mutates: collector.mutates,
        })
    }

    fn classify(&self, symbol: SymbolId, within: Span) -> Result<Piece, String> {
        let name = self.scoping.symbol_name(symbol).to_string();
        let declared = self.scoping.symbol_span(symbol);
        if within.start <= declared.start && declared.end <= within.end {
            return Ok(Piece::Inner(name));
        }
        if Some(symbol) == self.normalize {
            return Ok(Piece::Normalize);
        }
        let scope = self.scoping.symbol_scope_id(symbol);
        if scope == self.hook_scope {
            Ok(Piece::Local(name))
        } else if scope == self.scoping.root_scope_id() {
            Ok(Piece::Module(name))
        } else {
            Err(format!("reads \"{name}\" from a nested scope of the hook"))
        }
    }
}

struct Collector<'c> {
    context: &'c Context<'c>,
    member: Span,
    edits: Vec<(Span, Option<String>, Piece)>,
    globals: BTreeSet<String>,
    mutates: bool,
    shorthand: HashMap<Span, String>,
    error: Option<String>,
}

impl Collector<'_> {
    fn written(&mut self, mut object: &Expression<'_>) {
        loop {
            match object.without_parentheses() {
                Expression::Identifier(id) => {
                    let symbol = self
                        .context
                        .scoping
                        .get_reference(id.reference_id())
                        .symbol_id();
                    if let Some(symbol) = symbol
                        && matches!(
                            self.context.classify(symbol, self.member),
                            Ok(Piece::Local(_) | Piece::Module(_))
                        )
                    {
                        self.mutates = true;
                    }
                    return;
                }
                expression => match expression.as_member_expression() {
                    Some(member) => object = member.object(),
                    None => return,
                },
            }
        }
    }

    fn fail(&mut self, reason: impl Into<String>) {
        if self.error.is_none() {
            self.error = Some(reason.into());
        }
    }

    fn edit(&mut self, span: Span, symbol: SymbolId) {
        match self.context.classify(symbol, self.member) {
            Ok(piece) => {
                let key = self.shorthand.get(&span).cloned();
                self.edits.push((span, key, piece));
            }
            Err(reason) => self.fail(reason),
        }
    }
}

impl<'a> Visit<'a> for Collector<'_> {
    fn visit_assignment_expression(&mut self, assignment: &AssignmentExpression<'a>) {
        if let Some(member) = assignment.left.as_member_expression() {
            self.written(member.object());
        }
        oxc_ast_visit::walk::walk_assignment_expression(self, assignment);
    }

    fn visit_update_expression(&mut self, update: &UpdateExpression<'a>) {
        if let Some(member) = update.argument.as_member_expression() {
            self.written(member.object());
        }
        oxc_ast_visit::walk::walk_update_expression(self, update);
    }

    fn visit_unary_expression(&mut self, unary: &UnaryExpression<'a>) {
        if unary.operator == UnaryOperator::Delete
            && let Some(member) = unary.argument.as_member_expression()
        {
            self.written(member.object());
        }
        oxc_ast_visit::walk::walk_unary_expression(self, unary);
    }

    fn visit_object_property(&mut self, property: &ObjectProperty<'a>) {
        if property.shorthand
            && let Expression::Identifier(id) = &property.value
        {
            self.shorthand.insert(id.span, id.name.to_string());
        }
        oxc_ast_visit::walk::walk_object_property(self, property);
    }

    fn visit_binding_property(&mut self, property: &BindingProperty<'a>) {
        if property.shorthand
            && let Some(id) = property.value.get_binding_identifier()
        {
            self.shorthand.insert(id.span, id.name.to_string());
        }
        oxc_ast_visit::walk::walk_binding_property(self, property);
    }

    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        let reference = self.context.scoping.get_reference(id.reference_id());
        match reference.symbol_id() {
            Some(symbol) => {
                let declared = self.context.scoping.symbol_span(symbol);
                let inner = self.member.start <= declared.start && declared.end <= self.member.end;
                if reference.is_write() && !inner {
                    self.fail(format!("assigns to \"{}\" from the hook", id.name));
                }
                self.edit(id.span, symbol);
            }
            None => {
                if id.name == "arguments" {
                    self.fail("reads arguments");
                }
                self.globals.insert(id.name.to_string());
            }
        }
    }

    fn visit_binding_identifier(&mut self, id: &BindingIdentifier<'a>) {
        self.edit(id.span, id.symbol_id());
    }

    fn visit_assignment_target_property_identifier(
        &mut self,
        _target: &AssignmentTargetPropertyIdentifier<'a>,
    ) {
        self.fail("has a shorthand destructuring assignment");
    }

    fn visit_this_expression(&mut self, _this: &ThisExpression) {
        self.fail("reads this");
    }

    fn visit_super(&mut self, _sup: &Super) {
        self.fail("reads super");
    }
}

#[derive(Default)]
struct ReturnCounter {
    count: usize,
}

impl<'a> Visit<'a> for ReturnCounter {
    fn visit_return_statement(&mut self, _statement: &ReturnStatement<'a>) {
        self.count += 1;
    }

    fn visit_function(&mut self, _function: &Function<'a>, _flags: ScopeFlags) {}

    fn visit_arrow_function_expression(&mut self, _arrow: &ArrowFunctionExpression<'a>) {}
}
