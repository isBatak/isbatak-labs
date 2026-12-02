use std::collections::{HashMap, HashSet};
use std::path::Path;

use oxc_ast::AstKind;
use oxc_ast::ast::{
    ArrowFunctionBody, ArrowFunctionExpression, BindingPattern, Class, Expression,
    FormalParameters, Function, FunctionBody, IdentifierReference, ReturnStatement, Statement,
    Super, ThisExpression,
};
use oxc_ast_visit::Visit;
use oxc_semantic::{AstNodes, Scoping};
use oxc_span::{GetSpan, Span};
use oxc_syntax::scope::{ScopeFlags, ScopeId};
use oxc_syntax::symbol::SymbolId;

use super::rewrite::Param;
use crate::diagnostics::Diagnostic;

#[derive(Debug, Clone, Copy)]
pub struct ConnectInput<'s> {
    pub source: &'s str,
    pub path: &'s Path,
    pub span: Span,
    pub expose_service: bool,
}

#[derive(Debug, Default)]
pub struct ConnectPlan {
    pub params: HashMap<SymbolId, Param>,
    pub statements: Vec<Span>,
    pub dropped: HashSet<SymbolId>,
    pub body_names: Vec<String>,
    pub returns: Vec<Span>,
    pub empty_returns: Vec<Span>,
    pub diagnostics: Vec<Diagnostic>,
}

pub fn plan(scoping: &Scoping, nodes: &AstNodes<'_>, span: Span) -> ConnectPlan {
    let mut plan = ConnectPlan::default();
    let found = nodes.iter().find_map(|node| match node.kind() {
        AstKind::Function(function) if function.span == span => Some((
            &function.params,
            function.body.as_deref(),
            function.scope_id(),
            function.r#async || function.generator,
        )),
        AstKind::ArrowFunctionExpression(arrow) if arrow.span == span => Some((
            &arrow.params,
            match &arrow.body {
                ArrowFunctionBody::FunctionBody(body) => Some(&**body),
                _ => None,
            },
            arrow.scope_id(),
            arrow.r#async,
        )),
        _ => None,
    });
    let Some((params, body, scope, special)) = found else {
        plan.unsupported("connect that is not a function in its module", span);
        return plan;
    };
    if special {
        plan.unsupported("async or generator connect", span);
    }
    let Some(body) = body else {
        plan.unsupported("connect without a block body", span);
        return plan;
    };
    let service = plan.params(params);
    plan.body(scoping, body, service);
    if let Some(service) = service {
        plan.params.insert(service, Param::Service);
    }
    plan.receivers(body);
    plan.returns(body);
    plan.body_names(scoping, scope);
    plan
}

impl ConnectPlan {
    fn unsupported(&mut self, construct: &str, span: Span) {
        self.diagnostics
            .push(Diagnostic::unsupported_construct(construct, span));
    }

    fn params(&mut self, params: &FormalParameters<'_>) -> Option<SymbolId> {
        if let Some(rest) = &params.rest {
            self.unsupported("rest parameter in connect", rest.span);
        }
        if params.items.len() > 2 {
            self.unsupported("connect with more than two parameters", params.span);
        }
        let mut symbols = params.items.iter().map(|param| {
            if param.initializer.is_some() {
                self.diagnostics.push(Diagnostic::unsupported_construct(
                    "default value for a connect parameter",
                    param.span,
                ));
            }
            match &param.pattern {
                BindingPattern::BindingIdentifier(id) => Some(id.symbol_id()),
                pattern => {
                    self.diagnostics.push(Diagnostic::unsupported_construct(
                        "connect parameter that is not a plain identifier",
                        pattern.span(),
                    ));
                    None
                }
            }
        });
        let service = symbols.next().flatten();
        let normalize = symbols.next().flatten();
        if let Some(service) = service {
            self.dropped.insert(service);
        }
        if let Some(normalize) = normalize {
            self.dropped.insert(normalize);
            self.params.insert(normalize, Param::Normalize);
        }
        service
    }

    fn body(&mut self, scoping: &Scoping, body: &FunctionBody<'_>, service: Option<SymbolId>) {
        for statement in &body.statements {
            if let Some(service) = service
                && self.service_destructure(scoping, statement, service)
            {
                continue;
            }
            self.statements.push(statement.span());
        }
    }

    fn service_destructure(
        &mut self,
        scoping: &Scoping,
        statement: &Statement<'_>,
        service: SymbolId,
    ) -> bool {
        let Statement::VariableDeclaration(declaration) = statement else {
            return false;
        };
        let reads_service = |init: &Option<Expression<'_>>| {
            matches!(
                init,
                Some(Expression::Identifier(id))
                    if scoping.get_reference(id.reference_id()).symbol_id() == Some(service)
            )
        };
        if !declaration
            .declarations
            .iter()
            .all(|declarator| reads_service(&declarator.init))
        {
            return false;
        }
        for declarator in &declaration.declarations {
            let BindingPattern::ObjectPattern(pattern) = &declarator.id else {
                self.unsupported(
                    "connect service bound to something other than an object pattern",
                    declarator.span,
                );
                continue;
            };
            if let Some(rest) = &pattern.rest {
                self.unsupported("rest element in the connect service pattern", rest.span);
            }
            for property in &pattern.properties {
                let key = property.key.static_name();
                match (&key, &property.value) {
                    (Some(key), BindingPattern::BindingIdentifier(id)) => {
                        let param = match key.as_ref() {
                            "state" => Param::State,
                            "send" => Param::Send,
                            "context" => Param::Context,
                            "prop" => Param::Prop,
                            "scope" => Param::Scope,
                            "computed" => Param::Computed,
                            "refs" => Param::Refs,
                            _ => Param::Other,
                        };
                        self.params.insert(id.symbol_id(), param);
                        self.dropped.insert(id.symbol_id());
                    }
                    _ => self.unsupported(
                        "connect service property that is not a plain binding",
                        property.span,
                    ),
                }
            }
        }
        true
    }

    fn receivers(&mut self, body: &FunctionBody<'_>) {
        let mut finder = ReceiverFinder::default();
        finder.visit_function_body(body);
        for (name, span) in finder.found {
            self.unsupported(&format!("{name} in connect"), span);
        }
    }

    fn returns(&mut self, body: &FunctionBody<'_>) {
        let mut finder = ReturnFinder::default();
        finder.visit_function_body(body);
        self.returns = finder.arguments;
        self.empty_returns = finder.empty;
    }

    fn body_names(&mut self, scoping: &Scoping, scope: ScopeId) {
        self.body_names = scoping
            .symbol_ids()
            .filter(|symbol| scoping.symbol_scope_id(*symbol) == scope)
            .filter(|symbol| !self.dropped.contains(symbol))
            .map(|symbol| scoping.symbol_name(symbol).to_string())
            .collect();
    }
}

#[derive(Default)]
struct ReturnFinder {
    arguments: Vec<Span>,
    empty: Vec<Span>,
}

impl<'a> Visit<'a> for ReturnFinder {
    fn visit_return_statement(&mut self, statement: &ReturnStatement<'a>) {
        match &statement.argument {
            Some(argument) => self.arguments.push(argument.span()),
            None => self.empty.push(statement.span),
        }
    }

    fn visit_function(&mut self, _function: &Function<'a>, _flags: ScopeFlags) {}

    fn visit_arrow_function_expression(&mut self, _arrow: &ArrowFunctionExpression<'a>) {}

    fn visit_class(&mut self, _class: &Class<'a>) {}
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
