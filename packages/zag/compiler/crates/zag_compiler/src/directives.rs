use oxc_ast::ast::{ArrowFunctionBody, ArrowFunctionExpression, Directive, FunctionBody, Program};

pub const USE_NO_ZAG: &str = "use no zag";

pub fn has_use_no_zag(directives: &[Directive<'_>]) -> bool {
    directives
        .iter()
        .any(|directive| directive.expression.value.as_str() == USE_NO_ZAG)
}

pub fn module_opts_out(program: &Program<'_>) -> bool {
    has_use_no_zag(&program.directives)
}

pub fn function_opts_out(body: &FunctionBody<'_>) -> bool {
    has_use_no_zag(&body.directives)
}

pub fn arrow_opts_out(arrow: &ArrowFunctionExpression<'_>) -> bool {
    match &arrow.body {
        ArrowFunctionBody::FunctionBody(body) => function_opts_out(body),
        _ => false,
    }
}
