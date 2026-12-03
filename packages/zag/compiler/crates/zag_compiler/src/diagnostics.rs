use std::fmt;
use std::str::FromStr;

use oxc_span::Span;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Severity {
    Info,
    Warning,
    Error,
    Critical,
}

impl Severity {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Info => "info",
            Self::Warning => "warning",
            Self::Error => "error",
            Self::Critical => "critical",
        }
    }
}

impl fmt::Display for Severity {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum DiagnosticCode {
    ParseError,
    UnsupportedCoreVersion,
    UnsupportedConstruct,
    UnresolvedMachine,
    OptedOut,
    ApiEscape,
    NotInlined,
    ContextEscape,
    Invariant,
}

impl DiagnosticCode {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::ParseError => "parse-error",
            Self::UnsupportedCoreVersion => "unsupported-core-version",
            Self::UnsupportedConstruct => "unsupported-construct",
            Self::UnresolvedMachine => "unresolved-machine",
            Self::OptedOut => "opted-out",
            Self::ApiEscape => "api-escape",
            Self::NotInlined => "not-inlined",
            Self::ContextEscape => "context-escape",
            Self::Invariant => "invariant",
        }
    }

    pub fn default_severity(self) -> Severity {
        match self {
            Self::ApiEscape | Self::NotInlined | Self::ContextEscape => Severity::Info,
            Self::OptedOut => Severity::Warning,
            Self::UnsupportedCoreVersion | Self::UnsupportedConstruct | Self::UnresolvedMachine => {
                Severity::Error
            }
            Self::ParseError | Self::Invariant => Severity::Critical,
        }
    }
}

impl fmt::Display for DiagnosticCode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Diagnostic {
    pub code: DiagnosticCode,
    pub severity: Severity,
    pub message: String,
    pub span: Span,
}

impl Diagnostic {
    pub fn new(code: DiagnosticCode, message: impl Into<String>, span: Span) -> Self {
        Self {
            code,
            severity: code.default_severity(),
            message: message.into(),
            span,
        }
    }

    pub fn with_severity(mut self, severity: Severity) -> Self {
        self.severity = severity;
        self
    }

    pub fn unsupported_construct(construct: &str, span: Span) -> Self {
        Self::new(
            DiagnosticCode::UnsupportedConstruct,
            format!("unsupported construct: {construct}"),
            span,
        )
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Location {
    pub offset: u32,
    pub line: u32,
    pub column: u32,
}

impl Location {
    pub fn of(source: &str, byte_offset: u32) -> Self {
        let mut end = (byte_offset as usize).min(source.len());
        while !source.is_char_boundary(end) {
            end -= 1;
        }
        let before = &source[..end];
        let line_start = before.rfind('\n').map_or(0, |index| index + 1);
        let utf16 = |text: &str| u32::try_from(text.encode_utf16().count()).unwrap_or(u32::MAX);
        Self {
            offset: utf16(before),
            line: u32::try_from(before.matches('\n').count() + 1).unwrap_or(u32::MAX),
            column: utf16(&before[line_start..]),
        }
    }
}

impl fmt::Display for Diagnostic {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "{}[{}] {} ({}..{})",
            self.severity, self.code, self.message, self.span.start, self.span.end
        )
    }
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub enum PanicThreshold {
    #[default]
    None,
    Critical,
    All,
}

impl PanicThreshold {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::None => "none",
            Self::Critical => "critical",
            Self::All => "all",
        }
    }

    pub fn panics_on(self, diagnostic: &Diagnostic) -> bool {
        match self {
            Self::None => false,
            Self::Critical => diagnostic.severity == Severity::Critical,
            Self::All => diagnostic.severity >= Severity::Error,
        }
    }

    pub fn first_panic(self, diagnostics: &[Diagnostic]) -> Option<&Diagnostic> {
        diagnostics
            .iter()
            .find(|diagnostic| self.panics_on(diagnostic))
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct InvalidPanicThreshold(pub String);

impl fmt::Display for InvalidPanicThreshold {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "invalid panicThreshold \"{}\", expected \"none\", \"critical\" or \"all\"",
            self.0
        )
    }
}

impl std::error::Error for InvalidPanicThreshold {}

impl FromStr for PanicThreshold {
    type Err = InvalidPanicThreshold;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "none" => Ok(Self::None),
            "critical" => Ok(Self::Critical),
            "all" => Ok(Self::All),
            other => Err(InvalidPanicThreshold(other.to_string())),
        }
    }
}
