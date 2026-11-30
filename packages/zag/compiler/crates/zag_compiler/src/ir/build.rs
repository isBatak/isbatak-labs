use oxc_allocator::Allocator;
use oxc_ast::ast::{
    Argument, ArrayExpressionElement, ArrowFunctionBody, BindingPattern, Expression,
    FormalParameters, FunctionBody, ObjectExpression, ObjectProperty, ObjectPropertyKind,
    Statement,
};
use oxc_parser::Parser;
use oxc_span::{GetSpan, SourceType, Span};

use super::{
    BindableIr, ContextIr, EventIr, FunctionIr, GuardIr, InitialState, MachineIr, PropEntry,
    PropsIr, StateIr, TransitionIr,
};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::machine_loader::LoadedMachine;

const LATER_MACHINE_KEYS: &[&str] = &[
    "refs",
    "watch",
    "computed",
    "implementations",
    "entry",
    "exit",
    "effects",
];
const LATER_STATE_KEYS: &[&str] = &["entry", "exit", "effects", "tags"];

pub fn build_machine_ir(machine: &LoadedMachine) -> Result<MachineIr, Vec<Diagnostic>> {
    build_machine_ir_from_source(&machine.machine_module.source, machine.machine_config)
}

pub fn build_machine_ir_from_source(
    source: &str,
    config: Span,
) -> Result<MachineIr, Vec<Diagnostic>> {
    let allocator = Allocator::default();
    let slice = &source[config.start as usize..config.end as usize];
    let expression = Parser::new(&allocator, slice, SourceType::mjs())
        .parse_expression()
        .map_err(|errors| {
            errors
                .iter()
                .map(|error| Diagnostic::new(DiagnosticCode::ParseError, error.to_string(), config))
                .collect::<Vec<_>>()
        })?;
    let mut builder = Builder {
        base: config.start,
        diagnostics: Vec::new(),
    };
    let ir = builder.machine(&expression, config);
    match ir {
        Some(ir) if builder.diagnostics.is_empty() => Ok(ir),
        _ => Err(builder.diagnostics),
    }
}

struct Builder {
    base: u32,
    diagnostics: Vec<Diagnostic>,
}

enum Body<'b, 'a> {
    Expression(&'b Expression<'a>),
    Block(&'b FunctionBody<'a>),
}

struct FunctionParts<'b, 'a> {
    span: Span,
    params: &'b FormalParameters<'a>,
    body: Body<'b, 'a>,
}

struct Returned<'b, 'a> {
    prelude: Vec<Span>,
    value: &'b Expression<'a>,
}

impl Builder {
    fn abs(&self, span: Span) -> Span {
        Span::new(span.start + self.base, span.end + self.base)
    }

    fn unsupported(&mut self, construct: impl AsRef<str>, span: Span) {
        let span = self.abs(span);
        self.diagnostics
            .push(Diagnostic::unsupported_construct(construct.as_ref(), span));
    }

    fn machine(&mut self, expression: &Expression<'_>, config: Span) -> Option<MachineIr> {
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported(
                "machine config that is not an object literal",
                expression.span(),
            );
            return None;
        };

        let mut props = None;
        let mut initial_state = None;
        let mut context = None;
        let mut on = Vec::new();
        let mut states = Vec::new();

        for (key, property) in self.properties(object, "machine config") {
            match key.as_str() {
                "props" => props = self.props(&property.value),
                "initialState" => initial_state = self.initial_state(&property.value),
                "context" => context = self.context(&property.value),
                "on" => on = self.transition_map(&property.value),
                "states" => states = self.states(&property.value),
                "debug" => {}
                key if LATER_MACHINE_KEYS.contains(&key) => {}
                key => self.unsupported(format!("machine config key \"{key}\""), property.span),
            }
        }

        let Some(initial_state) = initial_state else {
            self.unsupported("machine without initialState", object.span);
            return None;
        };

        let ir = MachineIr {
            config,
            props,
            initial_state,
            context,
            on,
            states,
        };
        self.check_targets(&ir);
        Some(ir)
    }

    fn check_targets(&mut self, ir: &MachineIr) {
        let known = |name: &str| ir.states.iter().any(|state| state.name == name);
        let mut unknown = Vec::new();
        if let InitialState::Static { state, function } = &ir.initial_state
            && !known(state)
        {
            unknown.push((state.clone(), function.span));
        }
        let events = ir
            .on
            .iter()
            .chain(ir.states.iter().flat_map(|state| state.on.iter()));
        for event in events {
            for transition in &event.transitions {
                if let Some(target) = &transition.target
                    && !known(target)
                {
                    unknown.push((target.clone(), transition.span));
                }
            }
        }
        for (target, span) in unknown {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!("target \"{target}\" that is not a top-level state"),
                span,
            ));
        }
    }

    fn properties<'b, 'a>(
        &mut self,
        object: &'b ObjectExpression<'a>,
        what: &str,
    ) -> Vec<(String, &'b ObjectProperty<'a>)> {
        let mut properties = Vec::new();
        for kind in &object.properties {
            match kind {
                ObjectPropertyKind::ObjectProperty(property) => match property_key(property) {
                    Some(key) => properties.push((key, &**property)),
                    None => self.unsupported(format!("computed key in {what}"), property.span),
                },
                ObjectPropertyKind::SpreadProperty(spread) => {
                    self.unsupported(format!("spread in {what}"), spread.span);
                }
            }
        }
        properties
    }

    fn function<'b, 'a>(
        &mut self,
        expression: &'b Expression<'a>,
        what: &str,
    ) -> Option<FunctionParts<'b, 'a>> {
        let parts = match expression.without_parentheses() {
            Expression::ArrowFunctionExpression(arrow) if !arrow.r#async => Some(FunctionParts {
                span: arrow.span,
                params: &arrow.params,
                body: match &arrow.body {
                    ArrowFunctionBody::FunctionBody(body) => Body::Block(body),
                    body => body
                        .as_expression()
                        .map_or(Body::Expression(expression), Body::Expression),
                },
            }),
            Expression::FunctionExpression(function)
                if !function.r#async && !function.generator =>
            {
                function.body.as_ref().map(|body| FunctionParts {
                    span: function.span,
                    params: &function.params,
                    body: Body::Block(body),
                })
            }
            _ => None,
        };
        if parts.is_none() {
            self.unsupported(
                format!("{what} that is not a synchronous function"),
                expression.span(),
            );
        }
        parts
    }

    fn params(&mut self, params: &FormalParameters<'_>, what: &str) -> Vec<String> {
        let mut names = Vec::new();
        if params.rest.is_some() || params.items.len() > 1 {
            self.unsupported(format!("{what} with more than one parameter"), params.span);
            return names;
        }
        let Some(param) = params.items.first() else {
            return names;
        };
        let BindingPattern::ObjectPattern(pattern) = &param.pattern else {
            self.unsupported(
                format!("{what} parameter that is not destructured"),
                param.span,
            );
            return names;
        };
        if let Some(rest) = &pattern.rest {
            self.unsupported(format!("rest element in {what} parameters"), rest.span);
        }
        for property in &pattern.properties {
            let key = (!property.computed)
                .then(|| property.key.static_name())
                .flatten();
            match (key, &property.value) {
                (Some(key), BindingPattern::BindingIdentifier(id)) if id.name == key.as_ref() => {
                    names.push(key.to_string());
                }
                _ => self.unsupported(
                    format!("renamed or nested parameter in {what}"),
                    property.span,
                ),
            }
        }
        names
    }

    fn function_ir(&mut self, parts: &FunctionParts<'_, '_>, what: &str) -> FunctionIr {
        FunctionIr {
            span: self.abs(parts.span),
            params: self.params(parts.params, what),
        }
    }

    fn returned<'b, 'a>(
        &mut self,
        parts: &FunctionParts<'b, 'a>,
        what: &str,
    ) -> Option<Returned<'b, 'a>> {
        match parts.body {
            Body::Expression(expression) => Some(Returned {
                prelude: Vec::new(),
                value: expression.without_parentheses(),
            }),
            Body::Block(body) => {
                let last = body.statements.last();
                let Some(Statement::ReturnStatement(statement)) = last else {
                    self.unsupported(format!("{what} that does not end in a return"), body.span);
                    return None;
                };
                let Some(value) = &statement.argument else {
                    self.unsupported(format!("{what} that returns nothing"), statement.span);
                    return None;
                };
                let prelude = body.statements[..body.statements.len() - 1]
                    .iter()
                    .map(|statement| self.abs(statement.span()))
                    .collect();
                Some(Returned {
                    prelude,
                    value: value.without_parentheses(),
                })
            }
        }
    }

    fn props(&mut self, expression: &Expression<'_>) -> Option<PropsIr> {
        let parts = self.function(expression, "props")?;
        let function = self.function_ir(&parts, "props");
        let returned = self.returned(&parts, "props")?;
        let Expression::ObjectExpression(object) = returned.value else {
            self.unsupported(
                "props that do not return an object literal",
                returned.value.span(),
            );
            return None;
        };

        let mut defaults = Vec::new();
        let mut spread = None;
        let mut overrides = Vec::new();
        for kind in &object.properties {
            match kind {
                ObjectPropertyKind::SpreadProperty(element) => {
                    let is_props = matches!(
                        &element.argument,
                        Expression::Identifier(id) if id.name == "props"
                    );
                    if !is_props || spread.is_some() {
                        self.unsupported("spread in props other than one ...props", element.span);
                    }
                    spread = Some(self.abs(element.span));
                }
                ObjectPropertyKind::ObjectProperty(property) => {
                    let Some(key) = property_key(property) else {
                        self.unsupported("computed key in props", property.span);
                        continue;
                    };
                    let entry = PropEntry {
                        key,
                        property: self.abs(property.span),
                        value: self.abs(property.value.span()),
                        method: property.method,
                    };
                    if spread.is_some() {
                        overrides.push(entry);
                    } else {
                        defaults.push(entry);
                    }
                }
            }
        }

        Some(PropsIr {
            function,
            prelude: returned.prelude,
            defaults,
            spread,
            overrides,
        })
    }

    fn initial_state(&mut self, expression: &Expression<'_>) -> Option<InitialState> {
        let parts = self.function(expression, "initialState")?;
        let function = self.function_ir(&parts, "initialState");
        let literal = match parts.body {
            Body::Expression(expression) => string_literal(expression),
            Body::Block(body) => match body.statements.as_slice() {
                [Statement::ReturnStatement(statement)] => {
                    statement.argument.as_ref().and_then(string_literal)
                }
                _ => None,
            },
        };
        Some(match literal {
            Some(state) => InitialState::Static { state, function },
            None => InitialState::Dynamic { function },
        })
    }

    fn context(&mut self, expression: &Expression<'_>) -> Option<ContextIr> {
        let parts = self.function(expression, "context")?;
        let function = self.function_ir(&parts, "context");
        let returned = self.returned(&parts, "context")?;
        if let Some(first) = returned.prelude.first() {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                "statements before the return in context",
                *first,
            ));
        }
        let Expression::ObjectExpression(object) = returned.value else {
            self.unsupported(
                "context that does not return an object literal",
                returned.value.span(),
            );
            return None;
        };
        let bindables = self
            .properties(object, "context")
            .into_iter()
            .filter_map(|(key, property)| self.bindable(key, property))
            .collect();
        Some(ContextIr {
            function,
            bindables,
        })
    }

    fn bindable(&mut self, key: String, property: &ObjectProperty<'_>) -> Option<BindableIr> {
        let call = match property.value.without_parentheses() {
            Expression::CallExpression(call) if matches!(&call.callee, Expression::Identifier(id) if id.name == "bindable") => {
                call
            }
            value => {
                self.unsupported(
                    format!("context \"{key}\" that is not a bindable(() => ({{ ... }})) call"),
                    value.span(),
                );
                return None;
            }
        };
        let [Argument::ArrowFunctionExpression(factory)] = call.arguments.as_slice() else {
            self.unsupported(
                format!("bindable \"{key}\" without a single arrow factory"),
                call.span,
            );
            return None;
        };
        let factory_parts = FunctionParts {
            span: factory.span,
            params: &factory.params,
            body: match &factory.body {
                ArrowFunctionBody::FunctionBody(body) => Body::Block(body),
                body => Body::Expression(body.as_expression()?),
            },
        };
        if !factory.params.items.is_empty() || factory.r#async {
            self.unsupported(
                format!("bindable \"{key}\" factory with parameters"),
                factory.span,
            );
        }
        let returned = self.returned(&factory_parts, "bindable factory")?;
        if let Some(first) = returned.prelude.first() {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!("statements in bindable \"{key}\" factory"),
                *first,
            ));
        }
        let Expression::ObjectExpression(params) = returned.value else {
            self.unsupported(
                format!("bindable \"{key}\" factory that does not return an object literal"),
                returned.value.span(),
            );
            return None;
        };

        let mut bindable = BindableIr {
            key,
            span: self.abs(property.span),
            default_value: None,
            value: None,
            controlled_by: None,
            on_change: None,
            is_equal: None,
            hash: None,
            sync: false,
        };
        for (name, param) in self.properties(params, "bindable params") {
            let span = Some(self.abs(param.value.span()));
            match name.as_str() {
                "defaultValue" => bindable.default_value = span,
                "value" => {
                    bindable.value = span;
                    bindable.controlled_by = prop_read(&param.value);
                }
                "onChange" => bindable.on_change = span,
                "isEqual" => bindable.is_equal = span,
                "hash" => bindable.hash = span,
                "debug" => {}
                "sync" => match param.value.without_parentheses() {
                    Expression::BooleanLiteral(literal) => bindable.sync = literal.value,
                    value => self
                        .unsupported("bindable sync that is not a boolean literal", value.span()),
                },
                other => self.unsupported(format!("bindable param \"{other}\""), param.span),
            }
        }
        Some(bindable)
    }

    fn states(&mut self, expression: &Expression<'_>) -> Vec<StateIr> {
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported("states that are not an object literal", expression.span());
            return Vec::new();
        };
        let mut states = Vec::new();
        for (name, property) in self.properties(object, "states") {
            let Expression::ObjectExpression(node) = property.value.without_parentheses() else {
                self.unsupported(
                    format!("state \"{name}\" that is not an object literal"),
                    property.value.span(),
                );
                continue;
            };
            let mut on = Vec::new();
            for (key, entry) in self.properties(node, "state") {
                match key.as_str() {
                    "on" => on = self.transition_map(&entry.value),
                    key if LATER_STATE_KEYS.contains(&key) => {}
                    "states" | "initial" | "id" => {
                        self.unsupported(format!("nested state key \"{key}\""), entry.span);
                    }
                    key => self.unsupported(format!("state key \"{key}\""), entry.span),
                }
            }
            states.push(StateIr {
                name,
                span: self.abs(property.span),
                on,
            });
        }
        states
    }

    fn transition_map(&mut self, expression: &Expression<'_>) -> Vec<EventIr> {
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported("on that is not an object literal", expression.span());
            return Vec::new();
        };
        let mut events = Vec::new();
        for (event, property) in self.properties(object, "on") {
            let transitions = match property.value.without_parentheses() {
                Expression::ArrayExpression(array) => array
                    .elements
                    .iter()
                    .filter_map(|element| match element {
                        ArrayExpressionElement::SpreadElement(spread) => {
                            self.unsupported("spread in transitions", spread.span);
                            None
                        }
                        ArrayExpressionElement::Elision(elision) => {
                            self.unsupported("hole in transitions", elision.span);
                            None
                        }
                        element => self.transition(element.to_expression()),
                    })
                    .collect(),
                value => self.transition(value).into_iter().collect(),
            };
            events.push(EventIr { event, transitions });
        }
        events
    }

    fn transition(&mut self, expression: &Expression<'_>) -> Option<TransitionIr> {
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported(
                "transition that is not an object literal",
                expression.span(),
            );
            return None;
        };
        let mut transition = TransitionIr {
            span: self.abs(object.span),
            target: None,
            actions: Vec::new(),
            guard: None,
            reenter: false,
        };
        for (key, property) in self.properties(object, "transition") {
            let value = property.value.without_parentheses();
            match key.as_str() {
                "target" => match string_literal(value) {
                    Some(target) => transition.target = Some(target),
                    None => self.unsupported("target that is not a string literal", value.span()),
                },
                "actions" => transition.actions = self.action_list(value),
                "guard" => transition.guard = self.guard(value),
                "reenter" => match value {
                    Expression::BooleanLiteral(literal) => transition.reenter = literal.value,
                    value => {
                        self.unsupported("reenter that is not a boolean literal", value.span())
                    }
                },
                key => self.unsupported(format!("transition key \"{key}\""), property.span),
            }
        }
        Some(transition)
    }

    fn action_list(&mut self, expression: &Expression<'_>) -> Vec<String> {
        let Expression::ArrayExpression(array) = expression else {
            self.unsupported("actions that are not an array literal", expression.span());
            return Vec::new();
        };
        let mut actions = Vec::new();
        for element in &array.elements {
            match element.as_expression().and_then(string_literal) {
                Some(action) => actions.push(action),
                None => self.unsupported("action that is not a string literal", element.span()),
            }
        }
        actions
    }

    fn guard(&mut self, expression: &Expression<'_>) -> Option<GuardIr> {
        match expression {
            Expression::StringLiteral(literal) => Some(GuardIr::Named(literal.value.to_string())),
            Expression::ArrowFunctionExpression(_) | Expression::FunctionExpression(_) => {
                Some(GuardIr::Inline(self.abs(expression.span())))
            }
            Expression::CallExpression(_) => {
                self.unsupported("guard combinator", expression.span());
                None
            }
            _ => {
                self.unsupported("guard that is not a name or function", expression.span());
                None
            }
        }
    }
}

fn property_key(property: &ObjectProperty<'_>) -> Option<String> {
    if property.computed {
        return match &property.key.as_expression()? {
            Expression::StringLiteral(literal) => Some(literal.value.to_string()),
            _ => None,
        };
    }
    property.key.static_name().map(|name| name.to_string())
}

fn string_literal(expression: &Expression<'_>) -> Option<String> {
    match expression.without_parentheses() {
        Expression::StringLiteral(literal) => Some(literal.value.to_string()),
        _ => None,
    }
}

fn prop_read(expression: &Expression<'_>) -> Option<String> {
    let Expression::CallExpression(call) = expression.without_parentheses() else {
        return None;
    };
    if !matches!(&call.callee, Expression::Identifier(id) if id.name == "prop") {
        return None;
    }
    match call.arguments.as_slice() {
        [argument] => argument.as_expression().and_then(string_literal),
        _ => None,
    }
}
