use std::collections::HashMap;

use oxc_ast::ast::{
    Argument, ArrayExpressionElement, BindingPattern, CallExpression, Expression,
    ExpressionStatement, ForStatement, ForStatementInit, ForStatementLeft, IdentifierReference,
    ObjectPattern, ObjectProperty, Program, SimpleAssignmentTarget, StaticMemberExpression,
    UpdateExpression, UpdateOperator, VariableDeclaration, VariableDeclarationKind,
    VariableDeclarator,
};
use oxc_ast_visit::{Visit, walk};
use oxc_semantic::Scoping;
use oxc_span::{GetSpan, Span};
use oxc_syntax::symbol::SymbolId;

use crate::diagnostics::Diagnostic;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Phase {
    Render,
    Event,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Param {
    Prop,
    Context,
    Refs,
    State,
    Event,
    Send,
    Scope,
    Flush,
    Computed,
    Normalize,
    Service,
    GetContext,
    GetComputed,
    GetRefs,
    GetEvent,
    Action,
    ParamsObject,
    Other,
}

impl Param {
    pub fn from_name(name: &str) -> Self {
        match name {
            "prop" => Self::Prop,
            "context" => Self::Context,
            "refs" => Self::Refs,
            "state" => Self::State,
            "event" => Self::Event,
            "send" => Self::Send,
            "scope" => Self::Scope,
            "flush" => Self::Flush,
            "computed" => Self::Computed,
            "getContext" => Self::GetContext,
            "getComputed" => Self::GetComputed,
            "getRefs" => Self::GetRefs,
            "getEvent" => Self::GetEvent,
            "action" => Self::Action,
            _ => Self::Other,
        }
    }
}

#[derive(Debug, Clone)]
pub struct BindableNames {
    pub value: String,
    pub reference: String,
    pub setter: String,
    pub hash: String,
    pub initial: String,
}

#[derive(Debug, Clone)]
pub struct ComputedName {
    pub name: String,
    pub render: String,
    pub takes_event: bool,
}

#[derive(Debug, Clone)]
pub struct RefHelpers {
    pub get: String,
    pub set: String,
}

#[derive(Debug, Clone)]
pub struct Targets {
    pub props: String,
    pub props_ref: String,
    pub bindables: HashMap<String, BindableNames>,
    pub refs: String,
    pub ref_helpers: Option<RefHelpers>,
    pub state: String,
    pub state_ref: String,
    pub states: HashMap<String, Vec<String>>,
    pub tags: HashMap<String, Vec<String>>,
    pub send: String,
    pub scope: String,
    pub scope_ref: String,
    pub event_ref: String,
    pub previous_event_ref: String,
    pub flush_sync: String,
    pub normalize: String,
    pub computed: HashMap<String, ComputedName>,
    pub set_context: String,
    pub actions: HashMap<String, String>,
    pub service: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Edit {
    pub span: Span,
    pub text: String,
}

#[derive(Debug, Default)]
pub struct Rewrite {
    pub edits: Vec<Edit>,
    pub diagnostics: Vec<Diagnostic>,
    pub module_refs: Vec<(Span, SymbolId)>,
    pub hashes: Vec<(Span, String)>,
    pub computed: Vec<(Span, String)>,
    pub initials: Vec<(Span, String)>,
    pub dynamic_sets: Vec<Span>,
    pub services: Vec<Span>,
}

impl Rewrite {
    pub fn apply(&self, source: &str, span: Span) -> String {
        let mut out = String::new();
        let mut cursor = span.start;
        for edit in &self.edits {
            if edit.span.start < cursor || edit.span.end > span.end {
                continue;
            }
            out.push_str(&source[cursor as usize..edit.span.start as usize]);
            out.push_str(&edit.text);
            cursor = edit.span.end;
        }
        out.push_str(&source[cursor as usize..span.end as usize]);
        out
    }
}

pub struct Rewriter<'s> {
    scoping: &'s Scoping,
    params: &'s HashMap<SymbolId, Param>,
    targets: &'s Targets,
    phase: Phase,
    statement_call: Option<Span>,
    statement_update: Option<Span>,
    shorthand: Option<Span>,
    in_for_head: bool,
    out: Rewrite,
}

impl<'s> Rewriter<'s> {
    pub fn new(
        scoping: &'s Scoping,
        params: &'s HashMap<SymbolId, Param>,
        targets: &'s Targets,
        phase: Phase,
    ) -> Self {
        Self {
            scoping,
            params,
            targets,
            phase,
            statement_call: None,
            statement_update: None,
            shorthand: None,
            in_for_head: false,
            out: Rewrite::default(),
        }
    }

    pub fn finish(mut self) -> Rewrite {
        self.out
            .edits
            .sort_by_key(|edit| (edit.span.start, edit.span.end));
        self.out
    }

    fn symbol(&self, id: &IdentifierReference<'_>) -> Option<SymbolId> {
        self.scoping.get_reference(id.reference_id()).symbol_id()
    }

    fn param(&self, expression: &Expression<'_>) -> Option<(Param, &'static str)> {
        let param = match expression {
            Expression::Identifier(id) => *self.params.get(&self.symbol(id)?)?,
            Expression::StaticMemberExpression(member) => self.service_member(member)?,
            _ => return None,
        };
        Some((param, param_name(param)))
    }

    fn service_member(&self, member: &StaticMemberExpression<'_>) -> Option<Param> {
        let Expression::Identifier(id) = &member.object else {
            return None;
        };
        if self.params.get(&self.symbol(id)?) != Some(&Param::Service) {
            return None;
        }
        match Param::from_name(member.property.name.as_str()) {
            Param::Event | Param::Flush | Param::Action | Param::Other => None,
            param => Some(param),
        }
    }

    fn edit(&mut self, start: u32, end: u32, text: impl Into<String>) {
        self.out.edits.push(Edit {
            span: Span::new(start, end),
            text: text.into(),
        });
    }

    fn unsupported(&mut self, construct: impl AsRef<str>, span: Span) {
        self.out.diagnostics.push(Diagnostic::unsupported_construct(
            &format!("{} in generated code", construct.as_ref()),
            span,
        ));
    }

    fn props_access(&self) -> String {
        match self.phase {
            Phase::Render => self.targets.props.clone(),
            Phase::Event => format!("{}.current", self.targets.props_ref),
        }
    }

    fn scope_access(&self) -> String {
        match self.phase {
            Phase::Render => self.targets.scope.clone(),
            Phase::Event => format!("{}.current", self.targets.scope_ref),
        }
    }

    fn state_access(&self) -> String {
        match self.phase {
            Phase::Render => self.targets.state.clone(),
            Phase::Event => format!("{}.current", self.targets.state_ref),
        }
    }

    fn state_check(&mut self, states: &[String], span: Span) -> String {
        let access = self.state_access();
        let mut checks: Vec<String> = Vec::new();
        for state in states {
            let leaves = match self.targets.states.get(state) {
                Some(leaves) => leaves.clone(),
                None => {
                    self.unsupported(
                        format!("state.matches(\"{state}\") of an unknown state"),
                        span,
                    );
                    vec![state.clone()]
                }
            };
            checks.extend(
                leaves
                    .iter()
                    .map(|leaf| format!("{access} === {}", js_string(leaf))),
            );
        }
        if checks.is_empty() {
            "false".to_string()
        } else {
            format!("({})", checks.join(" || "))
        }
    }

    fn single_key(&mut self, call: &CallExpression<'_>, what: &str) -> Option<String> {
        match call.arguments.first() {
            Some(Argument::StringLiteral(literal)) => Some(literal.value.to_string()),
            _ => {
                self.unsupported(
                    format!("{what} with a key that is not a string literal"),
                    call.span,
                );
                None
            }
        }
    }

    fn bindable(&mut self, key: &str, span: Span) -> Option<BindableNames> {
        let names = self.targets.bindables.get(key).cloned();
        if names.is_none() {
            self.unsupported(
                format!("context key \"{key}\" that is not a bindable"),
                span,
            );
        }
        names
    }

    fn handle_call<'a>(&mut self, call: &CallExpression<'a>) -> bool
    where
        Self: Visit<'a>,
    {
        if let Some((param, _)) = self.param(&call.callee) {
            return self.param_call(param, call);
        }
        if let Expression::StaticMemberExpression(member) = &call.callee
            && let Some((param, _)) = self.param(&member.object)
        {
            return self.member_call(param, member, call);
        }
        false
    }

    fn param_call<'a>(&mut self, param: Param, call: &CallExpression<'a>) -> bool
    where
        Self: Visit<'a>,
    {
        match param {
            Param::Prop => {
                let props = self.props_access();
                match call.arguments.as_slice() {
                    [Argument::StringLiteral(literal)] => {
                        let text = format!("{props}{}", member_access(&literal.value));
                        self.edit(call.span.start, call.span.end, text);
                    }
                    [argument] if !argument.is_spread() => {
                        let span = argument.span();
                        self.edit(call.span.start, span.start, format!("{props}["));
                        self.edit(span.end, call.span.end, "]");
                        self.visit_argument(argument);
                    }
                    _ => self.unsupported("prop() without exactly one key", call.span),
                }
                true
            }
            Param::Flush => {
                match call.arguments.as_slice() {
                    [argument] if !argument.is_spread() => {
                        let span = argument.span();
                        let flush_sync = self.targets.flush_sync.clone();
                        self.edit(
                            call.span.start,
                            span.start,
                            format!("queueMicrotask(() => {flush_sync}("),
                        );
                        self.edit(span.end, call.span.end, "))");
                        self.visit_argument(argument);
                    }
                    _ => self.unsupported("flush() without exactly one callback", call.span),
                }
                true
            }
            Param::Action => {
                let names = match call.arguments.as_slice() {
                    [Argument::ArrayExpression(array)] => array
                        .elements
                        .iter()
                        .map(|element| match element {
                            ArrayExpressionElement::StringLiteral(literal) => {
                                Some(literal.value.to_string())
                            }
                            _ => None,
                        })
                        .collect::<Option<Vec<String>>>(),
                    _ => None,
                };
                let Some(names) = names else {
                    self.unsupported(
                        "action() without an array literal of action names",
                        call.span,
                    );
                    return true;
                };
                let mut calls = Vec::new();
                for name in names {
                    match self.targets.actions.get(&name) {
                        Some(text) => calls.push(text.clone()),
                        None => self.unsupported(
                            format!("action \"{name}\" without an implementation"),
                            call.span,
                        ),
                    }
                }
                let text = match calls.as_slice() {
                    [] => "void 0".to_string(),
                    [single] => single.clone(),
                    calls => format!("({})", calls.join(", ")),
                };
                self.edit(call.span.start, call.span.end, text);
                true
            }
            Param::Computed => {
                if let Some(key) = self.single_key(call, "computed()") {
                    match self.targets.computed.get(&key).cloned() {
                        Some(computed) => match self.phase {
                            Phase::Render => {
                                self.edit(
                                    call.span.start,
                                    call.span.end,
                                    format!("{}()", computed.render),
                                );
                                self.out.computed.push((call.span, key));
                            }
                            Phase::Event => {
                                let text = if computed.takes_event {
                                    format!("{}({}.current)", computed.name, self.targets.event_ref)
                                } else {
                                    format!("{}()", computed.name)
                                };
                                self.edit(call.span.start, call.span.end, text);
                            }
                        },
                        None => self.unsupported(
                            format!("computed(\"{key}\") without a computed function"),
                            call.span,
                        ),
                    }
                }
                true
            }
            _ => false,
        }
    }

    fn member_call<'a>(
        &mut self,
        param: Param,
        member: &StaticMemberExpression<'a>,
        call: &CallExpression<'a>,
    ) -> bool
    where
        Self: Visit<'a>,
    {
        let method = member.property.name.as_str();
        match (param, method) {
            (Param::Context, "get") => {
                if let Some(key) = self.single_key(call, "context.get()")
                    && let Some(names) = self.bindable(&key, call.span)
                {
                    let text = match self.phase {
                        Phase::Render => names.value,
                        Phase::Event => format!("{}.current", names.reference),
                    };
                    self.edit(call.span.start, call.span.end, text);
                }
                true
            }
            (Param::Context, "set")
                if !matches!(call.arguments.first(), Some(Argument::StringLiteral(_))) =>
            {
                match call.arguments.as_slice() {
                    [key, value] if !key.is_spread() && !value.is_spread() => {
                        let set_context = self.targets.set_context.clone();
                        self.edit(call.span.start, key.span().start, format!("{set_context}("));
                        self.out.dynamic_sets.push(call.span);
                        self.visit_argument(key);
                        self.visit_argument(value);
                    }
                    _ => self.unsupported("context.set() without a key and a value", call.span),
                }
                true
            }
            (Param::Context, "initial") => {
                if call.arguments.len() == 1
                    && let Some(key) = self.single_key(call, "context.initial()")
                    && let Some(names) = self.bindable(&key, call.span)
                {
                    self.edit(call.span.start, call.span.end, names.initial);
                    self.out.initials.push((call.span, key));
                } else if call.arguments.len() != 1 {
                    self.unsupported("context.initial() without exactly one key", call.span);
                }
                true
            }
            (Param::Context, "set") => {
                let Some(key) = self.single_key(call, "context.set()") else {
                    return true;
                };
                let Some(names) = self.bindable(&key, call.span) else {
                    return true;
                };
                match call.arguments.as_slice() {
                    [_, value] if !value.is_spread() => {
                        let span = value.span();
                        self.edit(call.span.start, span.start, format!("{}(", names.setter));
                        self.edit(span.end, call.span.end, ")");
                        self.visit_argument(value);
                    }
                    _ => self.unsupported("context.set() without a key and a value", call.span),
                }
                true
            }
            (Param::Context, "hash") => {
                if call.arguments.len() == 1
                    && let Some(key) = self.single_key(call, "context.hash()")
                    && let Some(names) = self.bindable(&key, call.span)
                {
                    let value = match self.phase {
                        Phase::Render => names.value,
                        Phase::Event => format!("{}.current", names.reference),
                    };
                    self.edit(
                        call.span.start,
                        call.span.end,
                        format!("{}({value})", names.hash),
                    );
                    self.out.hashes.push((call.span, key));
                } else if call.arguments.len() != 1 {
                    self.unsupported("context.hash() without exactly one key", call.span);
                }
                true
            }
            (Param::Refs, "get") => {
                if let (Some(helpers), Phase::Event) = (&self.targets.ref_helpers, self.phase) {
                    match call.arguments.as_slice() {
                        [key] if !key.is_spread() => {
                            let callee = call.callee.span();
                            self.edit(
                                callee.start,
                                key.span().start,
                                format!("{}({}, ", helpers.get, self.targets.refs),
                            );
                            self.visit_argument(key);
                        }
                        _ => self.unsupported("refs.get() without exactly one key", call.span),
                    }
                    return true;
                }
                let refs = format!("{}.current", self.targets.refs);
                match call.arguments.as_slice() {
                    [Argument::StringLiteral(literal)] => {
                        let text = format!("{refs}{}", member_access(&literal.value));
                        self.edit(call.span.start, call.span.end, text);
                    }
                    [key] if !key.is_spread() => {
                        let span = key.span();
                        self.edit(call.span.start, span.start, format!("{refs}["));
                        self.edit(span.end, call.span.end, "]");
                        self.visit_argument(key);
                    }
                    _ => self.unsupported("refs.get() without exactly one key", call.span),
                }
                true
            }
            (Param::Refs, "set") => {
                if let Some(helpers) = &self.targets.ref_helpers {
                    match call.arguments.as_slice() {
                        [key, value] if !key.is_spread() && !value.is_spread() => {
                            let callee = call.callee.span();
                            self.edit(
                                callee.start,
                                key.span().start,
                                format!("{}({}, ", helpers.set, self.targets.refs),
                            );
                            self.visit_argument(key);
                            self.visit_argument(value);
                        }
                        _ => self.unsupported("refs.set() without a key and a value", call.span),
                    }
                    return true;
                }
                let refs = format!("{}.current", self.targets.refs);
                let statement = self.statement_call == Some(call.span);
                let (open, close) = if statement { ("", "") } else { ("void (", ")") };
                match call.arguments.as_slice() {
                    [key, value] if !key.is_spread() && !value.is_spread() => {
                        let value_span = value.span();
                        match key {
                            Argument::StringLiteral(literal) => {
                                let target = format!("{refs}{}", member_access(&literal.value));
                                self.edit(
                                    call.span.start,
                                    value_span.start,
                                    format!("{open}{target} = "),
                                );
                            }
                            key => {
                                let key_span = key.span();
                                self.edit(
                                    call.span.start,
                                    key_span.start,
                                    format!("{open}{refs}["),
                                );
                                self.edit(key_span.end, value_span.start, "] = ");
                                self.visit_argument(key);
                            }
                        }
                        self.edit(value_span.end, call.span.end, close);
                        self.visit_argument(value);
                    }
                    _ => self.unsupported("refs.set() without a key and a value", call.span),
                }
                true
            }
            (Param::State, "matches") => {
                let mut states = Vec::new();
                for argument in &call.arguments {
                    match argument {
                        Argument::StringLiteral(literal) => states.push(literal.value.to_string()),
                        _ => {
                            self.unsupported("state.matches() with a non-literal state", call.span);
                            return true;
                        }
                    }
                }
                let text = self.state_check(&states, call.span);
                self.edit(call.span.start, call.span.end, text);
                true
            }
            (Param::State, "hasTag") => {
                if let Some(tag) = self.single_key(call, "state.hasTag()") {
                    let leaves = self.targets.tags.get(&tag).cloned().unwrap_or_default();
                    let access = self.state_access();
                    let checks: Vec<String> = leaves
                        .iter()
                        .map(|leaf| format!("{access} === {}", js_string(leaf)))
                        .collect();
                    let text = if checks.is_empty() {
                        "false".to_string()
                    } else {
                        format!("({})", checks.join(" || "))
                    };
                    self.edit(call.span.start, call.span.end, text);
                }
                true
            }
            (Param::State, "get") if call.arguments.is_empty() => {
                let text = self.state_access();
                self.edit(call.span.start, call.span.end, text);
                true
            }
            (Param::Event, "current") if call.arguments.is_empty() => {
                let text = format!("{}.current", self.targets.event_ref);
                self.edit(call.span.start, call.span.end, text);
                true
            }
            (Param::Event, "previous") if call.arguments.is_empty() => {
                let text = format!("{}.current", self.targets.previous_event_ref);
                self.edit(call.span.start, call.span.end, text);
                true
            }
            (Param::Context | Param::Refs | Param::State, _) => {
                self.unsupported(format!("{}.{method}()", param_name(param)), call.span);
                true
            }
            _ => false,
        }
    }
}

impl<'a> Visit<'a> for Rewriter<'_> {
    fn visit_variable_declaration(&mut self, declaration: &VariableDeclaration<'a>) {
        if let [declarator] = declaration.declarations.as_slice()
            && let Some((_, Param::Event)) = getter_alias(self.scoping, self.params, declarator)
            && let Some(init) = &declarator.init
        {
            let text = format!("{}.current", self.targets.event_ref);
            self.edit(init.span().start, init.span().end, text);
            return;
        }
        if let [declarator] = declaration.declarations.as_slice()
            && (getter_alias(self.scoping, self.params, declarator).is_some()
                || params_object_pattern(self.scoping, declaration).is_some_and(|(symbol, _)| {
                    self.params.get(&symbol) == Some(&Param::ParamsObject)
                }))
        {
            self.edit(declaration.span.start, declaration.span.end, "");
            return;
        }
        if declaration.kind == VariableDeclarationKind::Const
            && !self.in_for_head
            && let [declarator] = declaration.declarations.as_slice()
            && let BindingPattern::BindingIdentifier(id) = &declarator.id
            && let Some(init) = &declarator.init
            && !matches!(
                init.without_parentheses(),
                Expression::ArrowFunctionExpression(_) | Expression::FunctionExpression(_)
            )
            && reads_symbol(self.scoping, init, id.symbol_id())
        {
            let name = id.name.as_str();
            self.edit(
                declaration.span.start,
                init.span().start,
                format!("let {name};\n{name} = "),
            );
        }
        walk::walk_variable_declaration(self, declaration);
    }

    fn visit_for_statement_init(&mut self, init: &ForStatementInit<'a>) {
        let outer = std::mem::replace(&mut self.in_for_head, true);
        walk::walk_for_statement_init(self, init);
        self.in_for_head = outer;
    }

    fn visit_for_statement_left(&mut self, left: &ForStatementLeft<'a>) {
        let outer = std::mem::replace(&mut self.in_for_head, true);
        walk::walk_for_statement_left(self, left);
        self.in_for_head = outer;
    }

    fn visit_static_member_expression(&mut self, member: &StaticMemberExpression<'a>) {
        let Some(param) = self.service_member(member) else {
            walk::walk_static_member_expression(self, member);
            return;
        };
        let target = match param {
            Param::Send => self.targets.send.clone(),
            Param::Scope => self.scope_access(),
            _ => {
                self.unsupported(
                    format!(
                        "use of \"service.{}\" other than a supported call",
                        param_name(param)
                    ),
                    member.span,
                );
                return;
            }
        };
        self.edit(member.span.start, member.span.end, target);
    }

    fn visit_object_property(&mut self, property: &ObjectProperty<'a>) {
        if property.shorthand {
            let outer = self.shorthand.replace(property.value.span());
            walk::walk_object_property(self, property);
            self.shorthand = outer;
            return;
        }
        walk::walk_object_property(self, property);
    }

    fn visit_expression_statement(&mut self, statement: &ExpressionStatement<'a>) {
        match statement.expression.without_parentheses() {
            Expression::CallExpression(call) => self.statement_call = Some(call.span),
            Expression::UpdateExpression(update) => self.statement_update = Some(update.span),
            _ => {}
        }
        walk::walk_expression_statement(self, statement);
    }

    fn visit_for_statement(&mut self, statement: &ForStatement<'a>) {
        if let Some(Expression::UpdateExpression(update)) = statement
            .update
            .as_ref()
            .map(Expression::without_parentheses)
        {
            self.statement_update = Some(update.span);
        }
        walk::walk_for_statement(self, statement);
    }

    fn visit_update_expression(&mut self, update: &UpdateExpression<'a>) {
        let SimpleAssignmentTarget::AssignmentTargetIdentifier(id) = &update.argument else {
            walk::walk_update_expression(self, update);
            return;
        };
        let Some(symbol) = self.symbol(id) else {
            return;
        };
        if self.scoping.symbol_scope_id(symbol) == self.scoping.root_scope_id()
            || self.params.contains_key(&symbol)
        {
            walk::walk_update_expression(self, update);
            return;
        }
        let name = id.name.as_str();
        let operator = match update.operator {
            UpdateOperator::Increment => '+',
            UpdateOperator::Decrement => '-',
        };
        let assign = format!("{name} = {name} {operator} 1");
        let text = if self.statement_update == Some(update.span) {
            assign
        } else if update.prefix {
            format!("({assign})")
        } else {
            format!("[{name}, {assign}][0]")
        };
        self.edit(update.span.start, update.span.end, text);
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if !self.handle_call(call) {
            walk::walk_call_expression(self, call);
        }
    }

    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        let Some(symbol) = self.symbol(id) else {
            return;
        };
        if self.scoping.symbol_scope_id(symbol) == self.scoping.root_scope_id() {
            self.out.module_refs.push((id.span, symbol));
            return;
        }
        let Some(param) = self.params.get(&symbol).copied() else {
            return;
        };
        let rename = match param {
            Param::Scope => Some(self.scope_access()),
            Param::Send => Some(self.targets.send.clone()),
            Param::Normalize => Some(self.targets.normalize.clone()),
            Param::Service => {
                self.out.services.push(id.span);
                Some(self.targets.service.clone())
            }
            Param::Event => None,
            _ => {
                self.unsupported(
                    format!("use of \"{}\" other than a supported call", id.name),
                    id.span,
                );
                None
            }
        };
        if let Some(name) = rename
            && name != id.name.as_str()
        {
            let text = if self.shorthand == Some(id.span) {
                format!("{}: {name}", id.name)
            } else {
                name
            };
            self.edit(id.span.start, id.span.end, text);
        }
    }
}

fn reads_symbol(scoping: &Scoping, expression: &Expression<'_>, symbol: SymbolId) -> bool {
    struct Finder<'s> {
        scoping: &'s Scoping,
        symbol: SymbolId,
        found: bool,
    }
    impl<'a> Visit<'a> for Finder<'_> {
        fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
            if self.scoping.get_reference(id.reference_id()).symbol_id() == Some(self.symbol) {
                self.found = true;
            }
        }
    }
    let mut finder = Finder {
        scoping,
        symbol,
        found: false,
    };
    finder.visit_expression(expression);
    finder.found
}

fn params_object_pattern<'b, 'a>(
    scoping: &Scoping,
    declaration: &'b VariableDeclaration<'a>,
) -> Option<(SymbolId, &'b ObjectPattern<'a>)> {
    if declaration.kind != VariableDeclarationKind::Const {
        return None;
    }
    let [declarator] = declaration.declarations.as_slice() else {
        return None;
    };
    let BindingPattern::ObjectPattern(pattern) = &declarator.id else {
        return None;
    };
    let Some(Expression::Identifier(id)) = declarator
        .init
        .as_ref()
        .map(Expression::without_parentheses)
    else {
        return None;
    };
    let symbol = scoping.get_reference(id.reference_id()).symbol_id()?;
    Some((symbol, pattern))
}

pub fn object_pattern_bindings(pattern: &ObjectPattern<'_>) -> Vec<(String, SymbolId)> {
    pattern
        .properties
        .iter()
        .filter_map(|property| {
            let key = property.key.static_name()?;
            let BindingPattern::BindingIdentifier(id) = &property.value else {
                return None;
            };
            Some((key.to_string(), id.symbol_id()))
        })
        .collect()
}

pub struct ParamsObjectFinder<'s> {
    scoping: &'s Scoping,
    symbol: SymbolId,
    pub patterns: Vec<Vec<(String, SymbolId)>>,
}

impl<'s> ParamsObjectFinder<'s> {
    pub fn new(scoping: &'s Scoping, symbol: SymbolId) -> Self {
        Self {
            scoping,
            symbol,
            patterns: Vec::new(),
        }
    }
}

impl<'a> Visit<'a> for ParamsObjectFinder<'_> {
    fn visit_variable_declaration(&mut self, declaration: &VariableDeclaration<'a>) {
        if let Some((symbol, pattern)) = params_object_pattern(self.scoping, declaration)
            && symbol == self.symbol
        {
            self.patterns.push(object_pattern_bindings(pattern));
            return;
        }
        walk::walk_variable_declaration(self, declaration);
    }
}

fn getter_alias(
    scoping: &Scoping,
    params: &HashMap<SymbolId, Param>,
    declarator: &VariableDeclarator<'_>,
) -> Option<(SymbolId, Param)> {
    let BindingPattern::BindingIdentifier(id) = &declarator.id else {
        return None;
    };
    let Some(Expression::CallExpression(call)) = declarator.init.as_ref() else {
        return None;
    };
    let Expression::Identifier(callee) = &call.callee else {
        return None;
    };
    if !call.arguments.is_empty() {
        return None;
    }
    let symbol = scoping.get_reference(callee.reference_id()).symbol_id()?;
    let target = match params.get(&symbol)? {
        Param::GetContext => Param::Context,
        Param::GetComputed => Param::Computed,
        Param::GetRefs => Param::Refs,
        Param::GetEvent => Param::Event,
        _ => return None,
    };
    Some((id.symbol_id(), target))
}

pub fn getter_aliases<'a>(
    program: &Program<'a>,
    scoping: &Scoping,
    params: &HashMap<SymbolId, Param>,
) -> Vec<(SymbolId, Param)> {
    struct Finder<'s> {
        scoping: &'s Scoping,
        params: &'s HashMap<SymbolId, Param>,
        found: Vec<(SymbolId, Param)>,
    }
    impl<'a> Visit<'a> for Finder<'_> {
        fn visit_variable_declarator(&mut self, declarator: &VariableDeclarator<'a>) {
            if let Some(alias) = getter_alias(self.scoping, self.params, declarator) {
                self.found.push(alias);
            }
            walk::walk_variable_declarator(self, declarator);
        }
    }
    let mut finder = Finder {
        scoping,
        params,
        found: Vec::new(),
    };
    finder.visit_program(program);
    finder.found
}

fn param_name(param: Param) -> &'static str {
    match param {
        Param::Prop => "prop",
        Param::Context => "context",
        Param::Refs => "refs",
        Param::State => "state",
        Param::Event => "event",
        Param::Send => "send",
        Param::Scope => "scope",
        Param::Flush => "flush",
        Param::Computed => "computed",
        Param::Normalize => "normalize",
        Param::Service => "service",
        Param::GetContext => "getContext",
        Param::GetComputed => "getComputed",
        Param::GetRefs => "getRefs",
        Param::GetEvent => "getEvent",
        Param::Action => "action",
        Param::ParamsObject => "params",
        Param::Other => "parameter",
    }
}

pub fn is_identifier(name: &str) -> bool {
    let mut chars = name.chars();
    chars
        .next()
        .is_some_and(|first| first.is_ascii_alphabetic() || first == '_' || first == '$')
        && chars.all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '$')
}

pub fn member_access(key: &str) -> String {
    if is_identifier(key) {
        format!(".{key}")
    } else {
        format!("[{}]", js_string(key))
    }
}

pub fn js_string(value: &str) -> String {
    let mut out = String::from("\"");
    for c in value.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}
