use oxc_ast::AstKind;
use oxc_ast::ast::{BindingPattern, VariableDeclarationKind};
use oxc_semantic::{AstNodes, Scoping};
use oxc_span::{GetSpan, Span};
use oxc_syntax::node::NodeId;

#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) struct Escape {
    pub span: Span,
    pub subject: String,
    pub reason: String,
}

pub(super) struct ApiEscapes<'s, 'a> {
    pub scoping: &'s Scoping,
    pub nodes: &'s AstNodes<'a>,
    pub source: &'a str,
}

impl<'s, 'a> ApiEscapes<'s, 'a> {
    pub fn of_connect(&self, connect: NodeId) -> Vec<Escape> {
        let (subject, parent) = self.outermost(connect);
        let subject_span = self.span(subject);
        let escape = |span: Span, reason: String| Escape {
            span,
            subject: "the connect result".to_string(),
            reason,
        };
        let AstKind::VariableDeclarator(declarator) = self.nodes.kind(parent) else {
            return vec![escape(subject_span, self.value_use(subject, parent))];
        };
        let BindingPattern::BindingIdentifier(id) = &declarator.id else {
            return vec![escape(declarator.id.span(), "is destructured".to_string())];
        };
        let is_const = matches!(
            self.nodes.parent_kind(parent),
            AstKind::VariableDeclaration(declaration)
                if declaration.kind == VariableDeclarationKind::Const
        );
        if !is_const {
            return vec![escape(id.span, "is bound with let or var".to_string())];
        }
        self.scoping
            .get_resolved_reference_ids(id.symbol_id())
            .iter()
            .map(|&reference| self.scoping.get_reference(reference))
            .filter(|reference| reference.is_value())
            .filter_map(|reference| {
                let node = reference.node_id();
                let reason = if reference.flags().is_member_write_target() {
                    Some("is mutated".to_string())
                } else {
                    self.reference_escape(node)
                };
                reason.map(|reason| Escape {
                    span: self.span(node),
                    subject: id.name.to_string(),
                    reason,
                })
            })
            .collect()
    }

    fn reference_escape(&self, node: NodeId) -> Option<String> {
        let (subject, parent) = self.outermost(node);
        let subject_span = self.span(subject);
        match self.nodes.kind(parent) {
            AstKind::StaticMemberExpression(member) if member.object.span() == subject_span => None,
            AstKind::ComputedMemberExpression(member) if member.object.span() == subject_span => {
                Some("is read with a computed key".to_string())
            }
            _ => Some(self.value_use(subject, parent)),
        }
    }

    fn value_use(&self, subject: NodeId, parent: NodeId) -> String {
        let subject_span = self.span(subject);
        match self.nodes.kind(parent) {
            AstKind::CallExpression(call) if call.callee.span() == subject_span => {
                "is called as a function".to_string()
            }
            AstKind::CallExpression(call) => {
                format!("is passed to {}()", self.text(call.callee.span()))
            }
            AstKind::NewExpression(new) => {
                format!("is passed to new {}()", self.text(new.callee.span()))
            }
            AstKind::JSXExpressionContainer(_) => self.jsx_use(parent),
            AstKind::JSXSpreadAttribute(_) => {
                format!(
                    "is spread into <{}>",
                    self.jsx_tag(self.nodes.parent_id(parent))
                )
            }
            AstKind::SpreadElement(_) => "is spread into another value".to_string(),
            AstKind::ReturnStatement(_) => {
                format!("is returned from {}", self.function_name(parent))
            }
            AstKind::ArrowFunctionExpression(arrow)
                if arrow.get_expression().map(GetSpan::span) == Some(subject_span) =>
            {
                format!("is returned from {}", self.function_name(subject))
            }
            AstKind::VariableDeclarator(declarator) => match &declarator.id {
                BindingPattern::BindingIdentifier(id) => format!("is aliased as {}", id.name),
                _ => "is destructured".to_string(),
            },
            AstKind::AssignmentExpression(assignment) => {
                format!("is assigned to {}", self.text(assignment.left.span()))
            }
            AstKind::ObjectProperty(property) => {
                format!(
                    "is stored in an object under {}",
                    self.text(property.key.span())
                )
            }
            AstKind::ArrayExpression(_) => {
                let (array, holder) = self.outermost(parent);
                match self.nodes.kind(holder) {
                    AstKind::CallExpression(call) if call.callee.span() != self.span(array) => {
                        format!(
                            "is listed in an array passed to {}()",
                            self.text(call.callee.span())
                        )
                    }
                    _ => "is stored in an array".to_string(),
                }
            }
            _ => "is used as a value".to_string(),
        }
    }

    fn jsx_use(&self, container: NodeId) -> String {
        let holder = self.nodes.parent_id(container);
        match self.nodes.kind(holder) {
            AstKind::JSXAttribute(attribute) => {
                let tag = self.jsx_tag(self.nodes.parent_id(holder));
                let name = self.text(attribute.name.span());
                if name == "value" && (tag.ends_with("Provider") || tag.ends_with("Context")) {
                    format!("is provided through context <{tag}>")
                } else {
                    format!("is passed to <{tag}> as {name}")
                }
            }
            _ => "is rendered as a JSX child".to_string(),
        }
    }

    fn jsx_tag(&self, opening: NodeId) -> String {
        match self.nodes.kind(opening) {
            AstKind::JSXOpeningElement(element) => self.text(element.name.span()),
            _ => "a JSX element".to_string(),
        }
    }

    fn function_name(&self, node: NodeId) -> String {
        let Some(function) = self.nodes.ancestors(node).find(|ancestor| {
            matches!(
                ancestor.kind(),
                AstKind::Function(_) | AstKind::ArrowFunctionExpression(_)
            )
        }) else {
            return "the module".to_string();
        };
        if let AstKind::Function(function) = function.kind()
            && let Some(id) = &function.id
        {
            return id.name.to_string();
        }
        let (_, holder) = self.outermost(function.id());
        match self.nodes.kind(holder) {
            AstKind::VariableDeclarator(declarator) => match &declarator.id {
                BindingPattern::BindingIdentifier(id) => id.name.to_string(),
                _ => "its function".to_string(),
            },
            _ => "its function".to_string(),
        }
    }

    fn outermost(&self, node: NodeId) -> (NodeId, NodeId) {
        let mut subject = node;
        loop {
            let parent = self.nodes.parent_id(subject);
            match self.nodes.kind(parent) {
                AstKind::ParenthesizedExpression(_)
                | AstKind::TSAsExpression(_)
                | AstKind::TSSatisfiesExpression(_)
                | AstKind::TSNonNullExpression(_)
                | AstKind::TSTypeAssertion(_)
                | AstKind::TSInstantiationExpression(_)
                    if parent != subject =>
                {
                    subject = parent;
                }
                _ => return (subject, parent),
            }
        }
    }

    fn span(&self, node: NodeId) -> Span {
        self.nodes.kind(node).span()
    }

    fn text(&self, span: Span) -> String {
        let text = span.source_text(self.source);
        if text.len() <= 40 && !text.contains('\n') {
            text.to_string()
        } else {
            "an expression".to_string()
        }
    }
}
