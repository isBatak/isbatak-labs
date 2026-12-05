use oxc_allocator::Allocator;
use oxc_ast::ast::{Declaration, Expression, Statement};
use oxc_parser::Parser;
use oxc_span::{SourceType, Span};
use zag_compiler::{
    Diagnostic, DiagnosticCode, Location, PanicThreshold, Severity, arrow_opts_out,
    function_opts_out, module_opts_out,
};

fn diagnostics() -> Vec<Diagnostic> {
    vec![
        Diagnostic::new(
            DiagnosticCode::OptedOut,
            "\"use no zag\" in Tabs",
            Span::new(0, 12),
        ),
        Diagnostic::unsupported_construct("dynamic machine config", Span::new(20, 40)),
        Diagnostic::new(
            DiagnosticCode::Invariant,
            "state missing",
            Span::new(50, 60),
        ),
    ]
}

#[test]
fn codes_map_to_default_severities() {
    let severities: Vec<Severity> = diagnostics().iter().map(|d| d.severity).collect();
    assert_eq!(
        severities,
        [Severity::Warning, Severity::Error, Severity::Critical]
    );
    assert_eq!(
        Diagnostic::new(DiagnosticCode::ParseError, "x", Span::default()).severity,
        Severity::Critical
    );
    assert_eq!(
        Diagnostic::new(DiagnosticCode::UnsupportedCoreVersion, "x", Span::default()).severity,
        Severity::Error
    );
}

#[test]
fn renders_diagnostics() {
    let rendered: Vec<String> = diagnostics().iter().map(ToString::to_string).collect();
    insta::assert_debug_snapshot!(rendered);
}

#[test]
fn panic_threshold_parses_from_option_strings() {
    assert_eq!("none".parse(), Ok(PanicThreshold::None));
    assert_eq!("critical".parse(), Ok(PanicThreshold::Critical));
    assert_eq!("all".parse(), Ok(PanicThreshold::All));
    assert_eq!(PanicThreshold::default(), PanicThreshold::None);
    let error = "all_errors".parse::<PanicThreshold>().unwrap_err();
    assert_eq!(
        error.to_string(),
        "invalid panicThreshold \"all_errors\", expected \"none\", \"critical\" or \"all\""
    );
    for threshold in [
        PanicThreshold::None,
        PanicThreshold::Critical,
        PanicThreshold::All,
    ] {
        assert_eq!(threshold.as_str().parse(), Ok(threshold));
    }
}

#[test]
fn panic_threshold_selects_diagnostics() {
    let diagnostics = diagnostics();
    let panicking = |threshold: PanicThreshold| -> Vec<DiagnosticCode> {
        diagnostics
            .iter()
            .filter(|d| threshold.panics_on(d))
            .map(|d| d.code)
            .collect()
    };
    assert_eq!(panicking(PanicThreshold::None), []);
    assert_eq!(
        panicking(PanicThreshold::Critical),
        [DiagnosticCode::Invariant]
    );
    assert_eq!(
        panicking(PanicThreshold::All),
        [
            DiagnosticCode::UnsupportedConstruct,
            DiagnosticCode::Invariant
        ]
    );
    assert_eq!(
        PanicThreshold::All
            .first_panic(&diagnostics)
            .map(|d| d.code),
        Some(DiagnosticCode::UnsupportedConstruct)
    );
    assert_eq!(PanicThreshold::None.first_panic(&diagnostics), None);
}

#[test]
fn warnings_can_be_raised_to_errors() {
    let diagnostic = Diagnostic::new(DiagnosticCode::OptedOut, "x", Span::default())
        .with_severity(Severity::Error);
    assert!(PanicThreshold::All.panics_on(&diagnostic));
    assert!(!PanicThreshold::Critical.panics_on(&diagnostic));
}

fn opted_out_functions(source: &str) -> (bool, Vec<String>) {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, source, SourceType::tsx()).parse();
    assert!(parsed.diagnostics.is_empty());
    let mut names = Vec::new();
    for statement in &parsed.program.body {
        match statement {
            Statement::FunctionDeclaration(function) => {
                if function
                    .body
                    .as_ref()
                    .is_some_and(|body| function_opts_out(body))
                {
                    names.push(function.id.as_ref().unwrap().name.to_string());
                }
            }
            Statement::ExportDeclaration(export) => {
                if let Declaration::FunctionDeclaration(function) = &export.declaration
                    && function
                        .body
                        .as_ref()
                        .is_some_and(|body| function_opts_out(body))
                {
                    names.push(function.id.as_ref().unwrap().name.to_string());
                }
            }
            Statement::VariableDeclaration(declaration) => {
                for declarator in &declaration.declarations {
                    let opts_out = match &declarator.init {
                        Some(Expression::ArrowFunctionExpression(arrow)) => arrow_opts_out(arrow),
                        Some(Expression::FunctionExpression(function)) => function
                            .body
                            .as_ref()
                            .is_some_and(|body| function_opts_out(body)),
                        _ => false,
                    };
                    if opts_out {
                        names.push(declarator.id.get_identifier_name().unwrap().to_string());
                    }
                }
            }
            _ => {}
        }
    }
    (module_opts_out(&parsed.program), names)
}

#[test]
fn detects_use_no_zag_in_functions() {
    let (module, names) = opted_out_functions(
        r#"
function Compiled() { return null; }
function Plain() { "use no zag"; return null; }
export function Exported() { 'use strict'; 'use no zag'; return null; }
const Arrow = () => { "use no zag"; return null; };
const Expr = function () { "use no zag"; return null; };
const Body = () => "use no zag";
function Later() { const x = 1; "use no zag"; return x; }
function Other() { "use no forget"; return null; }
"#,
    );
    assert!(!module);
    assert_eq!(names, ["Plain", "Exported", "Arrow", "Expr"]);
}

#[test]
fn detects_use_no_zag_at_module_level() {
    let (module, names) =
        opted_out_functions("\"use no zag\";\nexport function Tabs() { return null; }\n");
    assert!(module);
    assert!(names.is_empty());
    let (module, _) = opted_out_functions("import x from \"y\";\n\"use no zag\";\n");
    assert!(!module);
}

#[test]
fn locates_byte_offsets_as_utf16_lines_and_columns() {
    let source = "const a = 1;\nconst é = \"😀\"; x\n";
    let at = |needle: &str| Location::of(source, source.find(needle).unwrap() as u32);
    assert_eq!(
        Location::of(source, 0),
        Location {
            offset: 0,
            line: 1,
            column: 0
        }
    );
    assert_eq!(
        at("const é"),
        Location {
            offset: 13,
            line: 2,
            column: 0
        }
    );
    assert_eq!(
        at("x"),
        Location {
            offset: 29,
            line: 2,
            column: 16
        }
    );
    assert_eq!(
        Location::of(source, source.find('é').unwrap() as u32 + 1),
        Location {
            offset: 19,
            line: 2,
            column: 6
        }
    );
    assert_eq!(
        Location::of(source, 1000),
        Location {
            offset: 31,
            line: 3,
            column: 0
        }
    );
}

#[test]
fn parse_errors_point_at_the_failing_code() {
    let source = "import * as tabs from \"@zag-js/tabs\";\n\nconst broken = (;\n";
    let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("App.tsx");
    let output = zag_compiler::transform(source, &path);
    let [diagnostic] = output.diagnostics.as_slice() else {
        panic!("one diagnostic: {:?}", output.diagnostics);
    };
    assert_eq!(diagnostic.code, DiagnosticCode::ParseError);
    assert_eq!(
        diagnostic.span.start as usize,
        source.find("(;").unwrap() + 1
    );
}
