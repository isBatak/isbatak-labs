use std::collections::HashMap;

use oxc_allocator::Allocator;
use oxc_ast::AstKind;
use oxc_ast::ast::{
    Argument, ArrayExpression, ArrayExpressionElement, ArrowFunctionBody, ArrowFunctionExpression,
    BindingPattern, CallExpression, Class, Expression, FormalParameters, Function, FunctionBody,
    IdentifierReference, ObjectExpression, ObjectPattern, ObjectProperty, ObjectPropertyKind,
    PropertyKind, ReturnStatement, Statement, Super, ThisExpression, VariableDeclaration,
    VariableDeclarationKind,
};
use oxc_ast_visit::{Visit, walk};
use oxc_parser::Parser;
use oxc_semantic::SemanticBuilder;
use oxc_span::{GetSpan, SourceType, Span};
use oxc_syntax::scope::ScopeFlags;

use super::helpers::{Helper, Helpers};
use super::{
    ActionsIr, BindableIr, ChooseBranchIr, ChooseIr, CleanupIr, ContextIr, EffectIr, EventIr,
    FunctionIr, GuardIr, ImplementationsIr, InitialState, MachineIr, NamedFunctionIr, PropEntry,
    PropsIr, RefEntry, RefsIr, SendIr, StateIr, TimerIr, TimerKind, TrackIr, TransitionIr,
    WatchEffectIr, WatchIr,
};
use crate::diagnostics::{Diagnostic, DiagnosticCode};
use crate::machine_loader::{LoadedMachine, SUPPORTED_CORE_VERSION, top_level_variables};

const PARAMS: &[&str] = &[
    "state", "context", "event", "prop", "send", "action", "guard", "track", "refs", "computed",
    "flush", "scope", "choose",
];
const EFFECT_PARAMS: &[&str] = &[
    "state",
    "context",
    "event",
    "prop",
    "send",
    "action",
    "guard",
    "track",
    "refs",
    "computed",
    "flush",
    "scope",
    "choose",
    "watchEffect",
];
const PROPS_PARAMS: &[&str] = &["props", "scope"];
const CONTEXT_PARAMS: &[&str] = &[
    "prop",
    "bindable",
    "scope",
    "flush",
    "getContext",
    "getComputed",
    "getRefs",
    "getEvent",
];
const COMPUTED_PARAMS: &[&str] = &["context", "event", "prop", "refs", "scope", "computed"];
const INITIAL_STATE_PARAMS: &[&str] = &["prop"];
const REFS_PARAMS: &[&str] = &["prop", "context"];

pub fn build_machine_ir(machine: &LoadedMachine) -> Result<MachineIr, Vec<Diagnostic>> {
    build_machine_ir_from_source(&machine.machine_module.source, machine.machine_config)
}

pub fn build_machine_ir_from_source(
    source: &str,
    config: Span,
) -> Result<MachineIr, Vec<Diagnostic>> {
    let allocator = Allocator::default();
    let Some(slice) = source.get(config.start as usize..config.end as usize) else {
        return Err(vec![Diagnostic::new(
            DiagnosticCode::Invariant,
            "machine config span is outside the machine module",
            config,
        )]);
    };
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
        source: source.to_string(),
        helpers: Helpers::from_module(source),
        transition_constants: transition_constants(source, config),
        diagnostics: Vec::new(),
    };
    let ir = builder.machine(&expression, config);
    match ir {
        Some(ir) if builder.diagnostics.is_empty() => Ok(ir),
        Some(_) => Err(builder.diagnostics),
        None if builder.diagnostics.is_empty() => Err(vec![Diagnostic::new(
            DiagnosticCode::Invariant,
            "machine IR was not built and no diagnostic says why",
            config,
        )]),
        None => Err(builder.diagnostics),
    }
}

struct Builder {
    base: u32,
    source: String,
    helpers: Helpers,
    transition_constants: HashMap<String, Span>,
    diagnostics: Vec<Diagnostic>,
}

fn transition_constants(source: &str, config: Span) -> HashMap<String, Span> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, source, SourceType::mjs()).parse();
    let semantic = SemanticBuilder::new()
        .with_build_nodes(true)
        .build(&parsed.program)
        .semantic;
    let scoping = semantic.scoping();
    let nodes = semantic.nodes();
    let mut constants = HashMap::new();
    for declaration in top_level_variables(&parsed.program) {
        for declarator in declaration.declarations.iter() {
            let (BindingPattern::BindingIdentifier(id), Some(init)) =
                (&declarator.id, &declarator.init)
            else {
                continue;
            };
            if !matches!(
                init,
                Expression::ArrayExpression(_) | Expression::ObjectExpression(_)
            ) {
                continue;
            }
            let read_as_on_value =
                scoping
                    .get_resolved_references(id.symbol_id())
                    .all(|reference| {
                        let node = reference.node_id();
                        let span = nodes.get_node(node).span();
                        reference.is_read()
                            && !reference.is_write()
                            && config.start <= span.start
                            && span.end <= config.end
                            && matches!(
                                nodes.parent_kind(node),
                                AstKind::ObjectProperty(property) if property.value.span() == span
                            )
                    });
            if read_as_on_value {
                constants.insert(id.name.to_string(), init.span());
            }
        }
    }
    constants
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

    fn abs_send(&self, send: SendIr) -> SendIr {
        SendIr {
            span: self.abs(send.span),
            event: self.abs(send.event),
            types: send.types,
            replaces: send.replaces.map(|replaces| self.abs(replaces)),
        }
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
        let mut computed = Vec::new();
        let mut refs = None;
        let mut watch = None;
        let mut entry = ActionsIr::default();
        let mut exit = ActionsIr::default();
        let mut effects = Vec::new();
        let mut implementations = ImplementationsIr::default();

        for (key, property) in self.properties(object, "machine config") {
            match key.as_str() {
                "props" => props = self.props(&property.value),
                "initialState" => initial_state = self.initial_state(&property.value),
                "context" => context = self.context(&property.value),
                "on" => on = self.transition_map(&property.value),
                "states" => states = self.states(&property.value, None),
                "computed" => {
                    computed = self.named_functions(&property.value, "computed", COMPUTED_PARAMS);
                }
                "refs" => refs = self.refs(&property.value),
                "watch" => watch = self.watch(&property.value),
                "implementations" => implementations = self.implementations(&property.value),
                "entry" => entry = self.actions(&property.value),
                "exit" => exit = self.actions(&property.value),
                "effects" => effects = self.name_list(&property.value, "effect"),
                "debug" => {}
                "after" | "every" => self.unsupported(timer_key(&key), property.span),
                key => self.unsupported(format!("machine config key \"{key}\""), property.span),
            }
        }

        let Some(initial_state) = initial_state else {
            self.unsupported("machine without initialState", object.span);
            return None;
        };

        let mut ir = MachineIr {
            config,
            props,
            initial_state,
            context,
            on,
            states,
            computed,
            refs,
            watch,
            entry,
            exit,
            effects,
            implementations,
        };
        self.resolve_targets(&mut ir);
        self.check_implementations(&ir);
        Some(ir)
    }

    fn resolve_targets(&mut self, ir: &mut MachineIr) {
        let mut unknown = Vec::new();
        let initial = match &ir.initial_state {
            InitialState::Static { state, function } => match ir.resolve_initial(state) {
                Some(resolved) => Some(resolved),
                None => {
                    unknown.push((state.clone(), function.span));
                    None
                }
            },
            InitialState::Dynamic { .. } => None,
        };
        if let (Some(resolved), InitialState::Static { state, .. }) =
            (initial, &mut ir.initial_state)
        {
            *state = resolved;
        }
        let mut resolved = Vec::new();
        let sources = std::iter::once((None, &ir.on)).chain(
            ir.states
                .iter()
                .map(|state| (Some(state.name.as_str()), &state.on)),
        );
        for (source, events) in sources {
            for event in events {
                for transition in &event.transitions {
                    let Some(target) = &transition.target else {
                        resolved.push(None);
                        continue;
                    };
                    match ir.resolve_target(source, target) {
                        Some(path) => resolved.push(Some(path)),
                        None => {
                            unknown.push((target.clone(), transition.span));
                            resolved.push(transition.target.clone());
                        }
                    }
                }
            }
        }
        let mut resolved = resolved.into_iter();
        let events = ir
            .on
            .iter_mut()
            .chain(ir.states.iter_mut().flat_map(|state| state.on.iter_mut()));
        for event in events {
            for transition in &mut event.transitions {
                transition.target = resolved.next().flatten();
            }
        }
        for (target, span) in unknown {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!("target \"{target}\" that is not a state"),
                span,
            ));
        }
    }

    fn check_implementations(&mut self, ir: &MachineIr) {
        let implementations = &ir.implementations;
        let mut missing = Vec::new();
        let check_guard = |guard: &GuardIr, span: Span, missing: &mut Vec<(String, Span)>| {
            for name in guard.names() {
                if implementations.guard(name).is_none() {
                    missing.push((format!("guard \"{name}\""), span));
                }
            }
        };
        let check_actions = |actions: &ActionsIr, span: Span, missing: &mut Vec<_>| {
            for guard in actions.guards() {
                check_guard(guard, span, missing);
            }
            for name in actions.names() {
                if implementations.action(name).is_none() {
                    missing.push((format!("action \"{name}\""), span));
                }
            }
        };
        let transitions = ir
            .on
            .iter()
            .chain(ir.states.iter().flat_map(|state| state.on.iter()))
            .flat_map(|event| event.transitions.iter());
        for transition in transitions {
            if let Some(guard) = &transition.guard {
                check_guard(guard, transition.span, &mut missing);
            }
            check_actions(&transition.actions, transition.span, &mut missing);
        }
        check_actions(&ir.entry, ir.config, &mut missing);
        check_actions(&ir.exit, ir.config, &mut missing);
        for state in &ir.states {
            check_actions(&state.entry, state.span, &mut missing);
            check_actions(&state.exit, state.span, &mut missing);
        }
        let effects = ir.effects.iter().map(|effect| (effect, ir.config)).chain(
            ir.states
                .iter()
                .flat_map(|state| state.effects.iter().map(|effect| (effect, state.span))),
        );
        for (effect, span) in effects {
            if implementations.effect(effect).is_none() {
                missing.push((format!("effect \"{effect}\""), span));
            }
        }
        for track in ir.watch.iter().flat_map(|watch| watch.tracks.iter()) {
            for action in track.actions.iter().flatten() {
                if implementations.action(action).is_none() {
                    missing.push((format!("action \"{action}\""), track.span));
                }
            }
        }
        for (name, span) in missing {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!("{name} without an implementation"),
                span,
            ));
        }
    }

    fn properties<'b, 'a>(
        &mut self,
        object: &'b ObjectExpression<'a>,
        what: &str,
    ) -> Vec<(String, &'b ObjectProperty<'a>)> {
        let mut properties: Vec<(String, &'b ObjectProperty<'a>)> = Vec::new();
        for kind in &object.properties {
            match kind {
                ObjectPropertyKind::ObjectProperty(property)
                    if property.kind != PropertyKind::Init =>
                {
                    self.unsupported(format!("getter or setter in {what}"), property.span);
                }
                ObjectPropertyKind::ObjectProperty(property) => match property_key(property) {
                    Some(key) if properties.iter().any(|(seen, _)| *seen == key) => {
                        self.unsupported(
                            format!("duplicate key \"{key}\" in {what}"),
                            property.span,
                        );
                    }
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

    fn params(
        &mut self,
        parts: &FunctionParts<'_, '_>,
        what: &str,
        allowed: &[&str],
    ) -> Vec<String> {
        let params = parts.params;
        let mut names = Vec::new();
        if params.rest.is_some() || params.items.len() > 1 {
            self.unsupported(format!("{what} with more than one parameter"), params.span);
            return names;
        }
        let Some(param) = params.items.first() else {
            return names;
        };
        if let Some(initializer) = &param.initializer {
            self.unsupported(
                format!("default value for {what} parameter"),
                initializer.span(),
            );
        }
        let patterns = match (&param.pattern, &parts.body) {
            (BindingPattern::ObjectPattern(pattern), _) => vec![PatternIr::new(pattern)],
            (BindingPattern::BindingIdentifier(id), Body::Block(body)) => {
                let mut finder = ParamsObjectFinder {
                    name: id.name.as_str(),
                    patterns: Vec::new(),
                    other: Vec::new(),
                };
                finder.visit_function_body(body);
                for span in finder.other {
                    self.unsupported(
                        format!(
                            "use of {what} parameter \"{}\" other than const {{ ... }} = {}",
                            id.name, id.name
                        ),
                        span,
                    );
                }
                finder.patterns
            }
            _ => {
                self.unsupported(
                    format!("{what} parameter that is not destructured"),
                    param.span,
                );
                return names;
            }
        };
        for pattern in patterns {
            if let Some(rest) = pattern.rest {
                self.unsupported(format!("rest element in {what} parameters"), rest);
            }
            for property in pattern.properties {
                match property.key {
                    Some(key) if property.same_name && !allowed.contains(&key.as_str()) => {
                        self.unsupported(
                            format!(
                                "parameter \"{key}\" in {what}, which the runtime does not pass"
                            ),
                            property.span,
                        );
                    }
                    Some(key) if property.same_name => {
                        if !names.contains(&key) {
                            names.push(key);
                        }
                    }
                    _ => self.unsupported(
                        format!("renamed or nested parameter in {what}"),
                        property.span,
                    ),
                }
            }
        }
        names
    }

    fn function_ir(
        &mut self,
        parts: &FunctionParts<'_, '_>,
        what: &str,
        allowed: &[&str],
    ) -> FunctionIr {
        self.check_receiver(parts, what);
        let mut calls = CallFinder::default();
        let (body, concise) = match parts.body {
            Body::Expression(expression) => {
                calls.visit_expression(expression);
                (expression.span(), true)
            }
            Body::Block(body) => {
                calls.visit_function_body(body);
                (body.span, false)
            }
        };
        FunctionIr {
            span: self.abs(parts.span),
            params: self.params(parts, what, allowed),
            body: self.abs(body),
            concise,
            sends: calls
                .sends
                .into_iter()
                .map(|send| self.abs_send(send))
                .collect(),
            timers: calls
                .timers
                .into_iter()
                .map(|timer| TimerIr {
                    span: self.abs(timer.span),
                    kind: timer.kind,
                    delay: timer.delay.map(|delay| self.abs(delay)),
                })
                .collect(),
        }
    }

    fn check_receiver(&mut self, parts: &FunctionParts<'_, '_>, what: &str) {
        let mut finder = ReceiverFinder::default();
        match parts.body {
            Body::Expression(expression) => finder.visit_expression(expression),
            Body::Block(body) => finder.visit_function_body(body),
        }
        for (name, span) in finder.found {
            self.unsupported(format!("{name} in {what}"), span);
        }
    }

    fn named_functions(
        &mut self,
        expression: &Expression<'_>,
        what: &str,
        allowed: &[&str],
    ) -> Vec<NamedFunctionIr> {
        self.named_functions_with(expression, what, allowed, |_, named, _| named)
    }

    fn named_functions_with<T>(
        &mut self,
        expression: &Expression<'_>,
        what: &str,
        allowed: &[&str],
        mut map: impl FnMut(&mut Self, NamedFunctionIr, &FunctionParts<'_, '_>) -> T,
    ) -> Vec<T> {
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported(
                format!("{what} that is not an object literal"),
                expression.span(),
            );
            return Vec::new();
        };
        let mut functions = Vec::new();
        for (name, property) in self.properties(object, what) {
            let what = format!("{what} \"{name}\"");
            let Some(parts) = self.function(&property.value, &what) else {
                continue;
            };
            let function = self.function_ir(&parts, &what, allowed);
            let named = NamedFunctionIr {
                name,
                property: self.abs(property.span),
                method: property.method,
                function,
            };
            functions.push(map(self, named, &parts));
        }
        functions
    }

    fn implementations(&mut self, expression: &Expression<'_>) -> ImplementationsIr {
        let mut implementations = ImplementationsIr::default();
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported(
                "implementations that are not an object literal",
                expression.span(),
            );
            return implementations;
        };
        for (key, property) in self.properties(object, "implementations") {
            match key.as_str() {
                "guards" => {
                    implementations.guards = self.named_functions(&property.value, "guard", PARAMS);
                }
                "actions" => {
                    implementations.actions =
                        self.named_functions(&property.value, "action", PARAMS);
                }
                "effects" => {
                    implementations.effects = self.named_functions_with(
                        &property.value,
                        "effect",
                        EFFECT_PARAMS,
                        Self::effect,
                    );
                }
                key => self.unsupported(format!("implementations key \"{key}\""), property.span),
            }
        }
        implementations
    }

    fn refs(&mut self, expression: &Expression<'_>) -> Option<RefsIr> {
        let parts = self.function(expression, "refs")?;
        let function = self.function_ir(&parts, "refs", REFS_PARAMS);
        let returned = self.returned(&parts, "refs")?;
        if let Some(first) = returned.prelude.first() {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                "statements before the return in refs",
                *first,
            ));
        }
        let Expression::ObjectExpression(object) = returned.value else {
            self.unsupported(
                "refs that do not return an object literal",
                returned.value.span(),
            );
            return None;
        };
        let entries = self
            .properties(object, "refs")
            .into_iter()
            .map(|(key, property)| RefEntry {
                key,
                value: self.abs(property.value.span()),
            })
            .collect();
        Some(RefsIr { function, entries })
    }

    fn watch(&mut self, expression: &Expression<'_>) -> Option<WatchIr> {
        let parts = self.function(expression, "watch")?;
        let function = self.function_ir(&parts, "watch", PARAMS);
        let Body::Block(body) = parts.body else {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                "watch with an expression body",
                function.body,
            ));
            return None;
        };
        let tracks = body
            .statements
            .iter()
            .filter_map(|statement| match statement {
                Statement::ExpressionStatement(statement) => self.track(&statement.expression),
                statement => {
                    self.unsupported(
                        "statement in watch other than a track call",
                        statement.span(),
                    );
                    None
                }
            })
            .collect();
        Some(WatchIr { function, tracks })
    }

    fn track(&mut self, expression: &Expression<'_>) -> Option<TrackIr> {
        let call = match expression.without_parentheses() {
            Expression::CallExpression(call) if matches!(&call.callee, Expression::Identifier(id) if id.name == "track") => {
                call
            }
            expression => {
                self.unsupported(
                    "statement in watch other than a track call",
                    expression.span(),
                );
                return None;
            }
        };
        let [deps, callback] = call.arguments.as_slice() else {
            self.unsupported("track call without deps and a callback", call.span);
            return None;
        };
        let Some(Expression::ArrayExpression(array)) = deps.as_expression() else {
            self.unsupported("track deps that are not an array literal", deps.span());
            return None;
        };
        let dep_spans = self.deps(array, "track");
        let Some(callback) = callback.as_expression() else {
            self.unsupported("spread track callback", callback.span());
            return None;
        };
        let parts = self.function(callback, "track callback")?;
        if !parts.params.items.is_empty() || parts.params.rest.is_some() {
            self.unsupported("track callback with parameters", parts.params.span);
            return None;
        }
        let actions = self.track_actions(&parts);
        let callback = self.function_ir(&parts, "track callback", &[]);
        Some(TrackIr {
            span: self.abs(call.span),
            deps: dep_spans,
            callback,
            actions,
        })
    }

    fn deps(&mut self, array: &ArrayExpression<'_>, what: &str) -> Vec<Span> {
        let mut deps = Vec::new();
        for element in &array.elements {
            let dep = match element {
                ArrayExpressionElement::ArrowFunctionExpression(arrow)
                    if arrow.params.items.is_empty() && arrow.params.rest.is_none() =>
                {
                    match &arrow.body {
                        ArrowFunctionBody::FunctionBody(_) => None,
                        body => body.as_expression().map(GetSpan::span),
                    }
                }
                _ => None,
            };
            match dep {
                Some(span) => deps.push(self.abs(span)),
                None => self.unsupported(
                    format!("{what} dep that is not a parameterless concise arrow"),
                    element.span(),
                ),
            }
        }
        deps
    }

    fn effect(&mut self, named: NamedFunctionIr, parts: &FunctionParts<'_, '_>) -> EffectIr {
        let cleanup = self.cleanup(&named, parts);
        EffectIr {
            name: named.name,
            property: named.property,
            method: named.method,
            function: named.function,
            cleanup,
        }
    }

    fn cleanup(&mut self, named: &NamedFunctionIr, parts: &FunctionParts<'_, '_>) -> CleanupIr {
        if !named
            .function
            .params
            .iter()
            .any(|param| param == "watchEffect")
        {
            return if returns_value(parts) {
                CleanupIr::Returned
            } else {
                CleanupIr::None
            };
        }
        let returned = match parts.body {
            Body::Expression(expression) => Some(expression),
            Body::Block(body) => match body.statements.as_slice() {
                [Statement::ReturnStatement(statement)] => statement.argument.as_ref(),
                _ => None,
            },
        };
        if let Some(Expression::CallExpression(call)) =
            returned.map(Expression::without_parentheses)
            && matches!(&call.callee, Expression::Identifier(id) if id.name == "watchEffect")
        {
            return self
                .watch_effect(call)
                .map_or(CleanupIr::None, CleanupIr::WatchEffect);
        }
        self.unsupported(
            format!(
                "effect \"{}\" that uses watchEffect other than as its only return",
                named.name
            ),
            parts.span,
        );
        CleanupIr::None
    }

    fn watch_effect(&mut self, call: &CallExpression<'_>) -> Option<WatchEffectIr> {
        let [deps, setup] = call.arguments.as_slice() else {
            self.unsupported("watchEffect call without deps and a setup", call.span);
            return None;
        };
        let Some(Expression::ArrayExpression(array)) = deps.as_expression() else {
            self.unsupported(
                "watchEffect deps that are not an array literal",
                deps.span(),
            );
            return None;
        };
        let deps = self.deps(array, "watchEffect");
        let Some(setup) = setup.as_expression() else {
            self.unsupported("spread watchEffect setup", setup.span());
            return None;
        };
        let parts = self.function(setup, "watchEffect setup")?;
        if !parts.params.items.is_empty() || parts.params.rest.is_some() {
            self.unsupported("watchEffect setup with parameters", parts.params.span);
            return None;
        }
        let setup_returns = returns_value(&parts);
        let setup = self.function_ir(&parts, "watchEffect setup", &[]);
        Some(WatchEffectIr {
            span: self.abs(call.span),
            deps,
            setup,
            setup_returns,
        })
    }

    fn track_actions(&mut self, parts: &FunctionParts<'_, '_>) -> Option<Vec<String>> {
        let expression = match parts.body {
            Body::Expression(expression) => expression,
            Body::Block(body) => match body.statements.as_slice() {
                [Statement::ExpressionStatement(statement)] => &statement.expression,
                _ => return None,
            },
        };
        let Expression::CallExpression(call) = expression.without_parentheses() else {
            return None;
        };
        if !matches!(&call.callee, Expression::Identifier(id) if id.name == "action") {
            return None;
        }
        match call.arguments.as_slice() {
            [argument] => argument
                .as_expression()
                .map(|expression| self.action_list(expression.without_parentheses())),
            _ => None,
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
        let function = self.function_ir(&parts, "props", PROPS_PARAMS);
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
                    if property.kind != PropertyKind::Init {
                        self.unsupported("getter or setter in props", property.span);
                        continue;
                    }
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
        let function = self.function_ir(&parts, "initialState", INITIAL_STATE_PARAMS);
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
        let function = self.function_ir(&parts, "context", CONTEXT_PARAMS);
        let returned = self.returned(&parts, "context")?;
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
            prelude: returned.prelude,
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
        let body = match &factory.body {
            ArrowFunctionBody::FunctionBody(body) => Some(Body::Block(body)),
            body => body.as_expression().map(Body::Expression),
        };
        let Some(body) = body else {
            self.unsupported(
                format!("bindable \"{key}\" factory without a body"),
                factory.span,
            );
            return None;
        };
        let factory_parts = FunctionParts {
            span: factory.span,
            params: &factory.params,
            body,
        };
        if !factory.params.items.is_empty() || factory.r#async {
            self.unsupported(
                format!("bindable \"{key}\" factory with parameters"),
                factory.span,
            );
        }
        let returned = self.returned(&factory_parts, "bindable factory")?;
        let mut locals = Vec::new();
        if let Body::Block(body) = factory_parts.body {
            for statement in &body.statements[..body.statements.len().saturating_sub(1)] {
                match statement {
                    Statement::VariableDeclaration(declaration) => {
                        for declarator in &declaration.declarations {
                            match &declarator.id {
                                BindingPattern::BindingIdentifier(id) => {
                                    locals.push(id.name.to_string());
                                }
                                pattern => self.unsupported(
                                    format!("destructuring in bindable \"{key}\" factory"),
                                    pattern.span(),
                                ),
                            }
                        }
                    }
                    Statement::ExpressionStatement(_)
                    | Statement::IfStatement(_)
                    | Statement::BlockStatement(_) => {}
                    statement => self.unsupported(
                        format!("statement in bindable \"{key}\" factory"),
                        statement.span(),
                    ),
                }
            }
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
            prelude: returned.prelude,
            default_value: None,
            value: None,
            controlled_by: None,
            on_change: None,
            is_equal: None,
            hash: None,
            sync: false,
        };
        for (name, param) in self.properties(params, "bindable params") {
            if name != "defaultValue" {
                let mut references = NameFinder {
                    names: &locals,
                    found: Vec::new(),
                };
                references.visit_expression(&param.value);
                for (local, span) in references.found {
                    self.unsupported(
                        format!(
                            "bindable \"{}\" factory local \"{local}\" read outside defaultValue",
                            bindable.key
                        ),
                        span,
                    );
                }
            }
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
        if bindable.default_value.is_none()
            && let Some(first) = bindable.prelude.first()
        {
            self.diagnostics.push(Diagnostic::unsupported_construct(
                &format!(
                    "statements in bindable \"{}\" factory without a defaultValue",
                    bindable.key
                ),
                *first,
            ));
        }
        Some(bindable)
    }

    fn states(&mut self, expression: &Expression<'_>, parent: Option<&str>) -> Vec<StateIr> {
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
            if name.contains('.') || name.starts_with('#') {
                self.unsupported(format!("state name \"{name}\""), property.span);
                continue;
            }
            let path = match parent {
                Some(parent) => format!("{parent}.{name}"),
                None => name,
            };
            let mut state = StateIr {
                name: path.clone(),
                span: self.abs(property.span),
                initial: None,
                on: Vec::new(),
                tags: Vec::new(),
                entry: ActionsIr::default(),
                exit: ActionsIr::default(),
                effects: Vec::new(),
            };
            let mut children = None;
            for (key, entry) in self.properties(node, "state") {
                match key.as_str() {
                    "on" => state.on = self.transition_map(&entry.value),
                    "tags" => state.tags = self.name_list(entry.value.without_parentheses(), "tag"),
                    "entry" => state.entry = self.actions(&entry.value),
                    "exit" => state.exit = self.actions(&entry.value),
                    "effects" => {
                        state.effects = self.name_list(entry.value.without_parentheses(), "effect");
                    }
                    "initial" => match string_literal(&entry.value) {
                        Some(initial) => state.initial = Some(initial),
                        None => self.unsupported(
                            "initial that is not a string literal",
                            entry.value.span(),
                        ),
                    },
                    "states" => {
                        children = Some((self.states(&entry.value, Some(&path)), entry.span))
                    }
                    "after" | "every" => self.unsupported(timer_key(&key), entry.span),
                    key => self.unsupported(format!("state key \"{key}\""), entry.span),
                }
            }
            match (&state.initial, children) {
                (Some(initial), Some((children, span))) => {
                    let child = format!("{path}.{initial}");
                    if !children.iter().any(|candidate| candidate.name == child) {
                        self.unsupported(
                            format!("initial \"{initial}\" that is not a child state"),
                            span,
                        );
                    }
                    states.push(state);
                    states.extend(children);
                }
                (None, Some((children, span))) => {
                    self.unsupported(
                        format!("child states in \"{path}\" without an initial"),
                        span,
                    );
                    states.push(state);
                    states.extend(children);
                }
                (Some(_), None) => {
                    self.unsupported(
                        format!("initial in \"{path}\" without child states"),
                        state.span,
                    );
                    state.initial = None;
                    states.push(state);
                }
                (None, None) => states.push(state),
            }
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
                Expression::Identifier(id)
                    if self.transition_constants.contains_key(id.name.as_str()) =>
                {
                    self.constant_transitions(self.transition_constants[id.name.as_str()])
                }
                value => self.transitions(value),
            };
            events.push(EventIr { event, transitions });
        }
        events
    }

    fn constant_transitions(&mut self, span: Span) -> Vec<TransitionIr> {
        let allocator = Allocator::default();
        let source = self.source.clone();
        let slice = &source[span.start as usize..span.end as usize];
        let expression = match Parser::new(&allocator, slice, SourceType::mjs()).parse_expression()
        {
            Ok(expression) => expression,
            Err(_) => {
                self.diagnostics.push(Diagnostic::new(
                    DiagnosticCode::ParseError,
                    "module-level transitions that do not parse as an expression",
                    span,
                ));
                return Vec::new();
            }
        };
        let base = std::mem::replace(&mut self.base, span.start);
        let transitions = self.transitions(&expression);
        self.base = base;
        transitions
    }

    fn transitions(&mut self, value: &Expression<'_>) -> Vec<TransitionIr> {
        match value.without_parentheses() {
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
        }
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
            actions: ActionsIr::default(),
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
                "actions" => transition.actions = self.actions(value),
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
        self.name_list(expression, "action")
    }

    fn name_list(&mut self, expression: &Expression<'_>, what: &str) -> Vec<String> {
        let Expression::ArrayExpression(array) = expression else {
            self.unsupported(
                format!("{what}s that are not an array literal"),
                expression.span(),
            );
            return Vec::new();
        };
        let mut names = Vec::new();
        for element in &array.elements {
            match element.as_expression().and_then(string_literal) {
                Some(name) => names.push(name),
                None => {
                    self.unsupported(
                        format!("{what} that is not a string literal"),
                        element.span(),
                    );
                }
            }
        }
        names
    }

    fn helper(&self, call: &CallExpression<'_>) -> Option<Helper> {
        match &call.callee {
            Expression::Identifier(id) => self.helpers.get(id.name.as_str()),
            _ => None,
        }
    }

    fn actions(&mut self, expression: &Expression<'_>) -> ActionsIr {
        let expression = expression.without_parentheses();
        match expression {
            Expression::CallExpression(call) if self.helper(call) == Some(Helper::Choose) => self
                .choose(call)
                .map_or_else(ActionsIr::default, ActionsIr::Choose),
            Expression::CallExpression(call) => {
                self.unsupported("actions call that is not choose from setup()", call.span);
                ActionsIr::default()
            }
            expression => ActionsIr::List(self.action_list(expression)),
        }
    }

    fn choose(&mut self, call: &CallExpression<'_>) -> Option<ChooseIr> {
        let [argument] = call.arguments.as_slice() else {
            self.unsupported("choose without a single argument", call.span);
            return None;
        };
        let Some(argument) = argument.as_expression() else {
            self.unsupported("spread choose argument", argument.span());
            return None;
        };
        let branches = match argument.without_parentheses() {
            Expression::ArrayExpression(array) => array
                .elements
                .iter()
                .filter_map(|element| match element.as_expression() {
                    Some(branch) => self.choose_branch(branch),
                    None => {
                        self.unsupported("spread or hole in choose", element.span());
                        None
                    }
                })
                .collect(),
            branch => self.choose_branch(branch).into_iter().collect(),
        };
        Some(ChooseIr {
            span: self.abs(call.span),
            branches,
        })
    }

    fn choose_branch(&mut self, expression: &Expression<'_>) -> Option<ChooseBranchIr> {
        let Expression::ObjectExpression(object) = expression.without_parentheses() else {
            self.unsupported(
                "choose branch that is not an object literal",
                expression.span(),
            );
            return None;
        };
        let mut branch = ChooseBranchIr {
            span: self.abs(object.span),
            guard: None,
            actions: Vec::new(),
        };
        for (key, property) in self.properties(object, "choose branch") {
            let value = property.value.without_parentheses();
            match key.as_str() {
                "guard" => branch.guard = self.guard(value),
                "actions" => branch.actions = self.action_list(value),
                key => self.unsupported(format!("choose branch key \"{key}\""), property.span),
            }
        }
        Some(branch)
    }

    fn guard_combinator(&mut self, call: &CallExpression<'_>) -> Option<GuardIr> {
        let helper = self.helper(call);
        if !matches!(helper, Some(Helper::And | Helper::Or | Helper::Not)) {
            self.unsupported(
                "guard call that is not and/or/not from createGuards()",
                call.span,
            );
            return None;
        }
        let mut guards = Vec::new();
        for argument in &call.arguments {
            match argument.as_expression() {
                Some(expression) => guards.push(self.guard(expression.without_parentheses())),
                None => self.unsupported("spread guard combinator argument", argument.span()),
            }
        }
        if guards.len() != call.arguments.len() {
            return None;
        }
        let guards = guards.into_iter().collect::<Option<Vec<_>>>()?;
        match helper {
            Some(Helper::And) => Some(GuardIr::And(guards)),
            Some(Helper::Or) => Some(GuardIr::Or(guards)),
            _ => match <[GuardIr; 1]>::try_from(guards) {
                Ok([guard]) => Some(GuardIr::Not(Box::new(guard))),
                Err(_) => {
                    self.unsupported("not() without exactly one guard", call.span);
                    None
                }
            },
        }
    }

    fn guard(&mut self, expression: &Expression<'_>) -> Option<GuardIr> {
        match expression {
            Expression::StringLiteral(literal) => Some(GuardIr::Named(literal.value.to_string())),
            Expression::ArrowFunctionExpression(_) | Expression::FunctionExpression(_) => {
                let parts = self.function(expression, "inline guard")?;
                self.function_ir(&parts, "inline guard", PARAMS);
                Some(GuardIr::Inline(self.abs(expression.span())))
            }
            Expression::CallExpression(call) => self.guard_combinator(call),
            _ => {
                self.unsupported("guard that is not a name or function", expression.span());
                None
            }
        }
    }
}

struct PatternProperty {
    key: Option<String>,
    same_name: bool,
    span: Span,
}

struct PatternIr {
    properties: Vec<PatternProperty>,
    rest: Option<Span>,
}

impl PatternIr {
    fn new(pattern: &ObjectPattern<'_>) -> Self {
        Self {
            properties: pattern
                .properties
                .iter()
                .map(|property| {
                    let key = (!property.computed)
                        .then(|| property.key.static_name())
                        .flatten()
                        .map(|key| key.to_string());
                    let same_name = matches!(
                        (&key, &property.value),
                        (Some(key), BindingPattern::BindingIdentifier(id)) if id.name == key.as_str()
                    );
                    PatternProperty {
                        key,
                        same_name,
                        span: property.span,
                    }
                })
                .collect(),
            rest: pattern.rest.as_ref().map(|rest| rest.span),
        }
    }
}

struct ParamsObjectFinder<'n> {
    name: &'n str,
    patterns: Vec<PatternIr>,
    other: Vec<Span>,
}

impl<'a> Visit<'a> for ParamsObjectFinder<'_> {
    fn visit_variable_declaration(&mut self, declaration: &VariableDeclaration<'a>) {
        if declaration.kind == VariableDeclarationKind::Const
            && let [declarator] = declaration.declarations.as_slice()
            && let BindingPattern::ObjectPattern(pattern) = &declarator.id
            && matches!(
                declarator.init.as_ref().map(Expression::without_parentheses),
                Some(Expression::Identifier(id)) if id.name == self.name
            )
        {
            self.patterns.push(PatternIr::new(pattern));
            return;
        }
        walk::walk_variable_declaration(self, declaration);
    }

    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        if id.name == self.name {
            self.other.push(id.span);
        }
    }
}

struct NameFinder<'n> {
    names: &'n [String],
    found: Vec<(String, Span)>,
}

impl<'a> Visit<'a> for NameFinder<'_> {
    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        if self.names.iter().any(|name| name == id.name.as_str()) {
            self.found.push((id.name.to_string(), id.span));
        }
    }
}

#[derive(Default)]
struct ReceiverFinder {
    found: Vec<(&'static str, Span)>,
}

impl<'a> Visit<'a> for ReceiverFinder {
    fn visit_this_expression(&mut self, this: &ThisExpression) {
        self.found.push(("this", this.span));
    }

    fn visit_super(&mut self, sup: &Super) {
        self.found.push(("super", sup.span));
    }

    fn visit_identifier_reference(&mut self, id: &IdentifierReference<'a>) {
        if id.name == "arguments" {
            self.found.push(("arguments", id.span));
        }
    }

    fn visit_function(&mut self, _function: &Function<'a>, _flags: ScopeFlags) {}

    fn visit_class(&mut self, _class: &Class<'a>) {}
}

fn returns_value(parts: &FunctionParts<'_, '_>) -> bool {
    match parts.body {
        Body::Expression(_) => true,
        Body::Block(body) => {
            let mut finder = ReturnFinder::default();
            finder.visit_function_body(body);
            finder.found
        }
    }
}

#[derive(Default)]
struct ReturnFinder {
    found: bool,
}

impl<'a> Visit<'a> for ReturnFinder {
    fn visit_return_statement(&mut self, statement: &ReturnStatement<'a>) {
        if statement.argument.is_some() {
            self.found = true;
        }
    }

    fn visit_function(&mut self, _function: &Function<'a>, _flags: ScopeFlags) {}

    fn visit_arrow_function_expression(&mut self, _arrow: &ArrowFunctionExpression<'a>) {}
}

fn timer_key(key: &str) -> String {
    format!(
        "\"{key}\" timers, which @zag-js/core {SUPPORTED_CORE_VERSION} does not run; use an effect with a cleanup"
    )
}

#[derive(Default)]
struct CallFinder {
    sends: Vec<SendIr>,
    timers: Vec<TimerIr>,
}

impl<'a> Visit<'a> for CallFinder {
    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if let Expression::Identifier(callee) = &call.callee {
            let first = call.arguments.first().and_then(Argument::as_expression);
            match callee.name.as_str() {
                "send" => {
                    if let Some(event) = first {
                        self.sends.push(send_ir(call.span, event));
                    }
                }
                "setTimeout" | "setInterval" => {
                    let kind = if callee.name == "setTimeout" {
                        TimerKind::Timeout
                    } else {
                        TimerKind::Interval
                    };
                    self.timers.push(TimerIr {
                        span: call.span,
                        kind,
                        delay: call.arguments.get(1).map(GetSpan::span),
                    });
                }
                _ => {}
            }
        }
        walk::walk_call_expression(self, call);
    }
}

fn send_ir(span: Span, event: &Expression<'_>) -> SendIr {
    let mut types = None;
    let mut replaces = None;
    if let Expression::ObjectExpression(object) = event.without_parentheses() {
        for property in &object.properties {
            let ObjectPropertyKind::ObjectProperty(property) = property else {
                types = None;
                break;
            };
            match property_key(property).as_deref() {
                Some("type") => types = event_types(&property.value),
                Some("replaces") => replaces = Some(property.value.span()),
                _ => {}
            }
        }
    }
    SendIr {
        span,
        event: event.span(),
        types,
        replaces,
    }
}

fn event_types(expression: &Expression<'_>) -> Option<Vec<String>> {
    match expression.without_parentheses() {
        Expression::StringLiteral(literal) => Some(vec![literal.value.to_string()]),
        Expression::ConditionalExpression(conditional) => {
            let mut types = event_types(&conditional.consequent)?;
            for event in event_types(&conditional.alternate)? {
                if !types.contains(&event) {
                    types.push(event);
                }
            }
            Some(types)
        }
        _ => None,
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
