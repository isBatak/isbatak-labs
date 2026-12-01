use std::path::Path;

use oxc_sourcemap::SourceMapBuilder;
use oxc_span::Span;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Edit {
    pub span: Span,
    pub text: String,
}

#[derive(Debug, Default, Clone, Copy)]
struct Position {
    line: u32,
    column: u32,
}

impl Position {
    fn advance_char(&mut self, c: char) {
        if c == '\n' {
            self.line += 1;
            self.column = 0;
        } else {
            self.column += c.len_utf16() as u32;
        }
    }

    fn advance(&mut self, text: &str) {
        for c in text.chars() {
            self.advance_char(c);
        }
    }
}

struct Writer<'a> {
    code: String,
    builder: SourceMapBuilder<'a>,
    source_id: u32,
    generated: Position,
    original: Position,
}

impl Writer<'_> {
    fn mapped(&mut self) {
        self.builder.add_token(
            self.generated.line,
            self.generated.column,
            self.original.line,
            self.original.column,
            Some(self.source_id),
            None,
        );
    }

    fn unmapped(&mut self) {
        self.builder
            .add_token(self.generated.line, self.generated.column, 0, 0, None, None);
    }

    fn copy(&mut self, text: &str) {
        let mut previous: Option<char> = None;
        for c in text.chars() {
            if starts_segment(previous, c) {
                self.mapped();
            }
            self.code.push(c);
            self.generated.advance_char(c);
            self.original.advance_char(c);
            previous = Some(c);
        }
    }

    fn replace(&mut self, original: &str, text: &str) {
        if original.is_empty() {
            self.unmapped();
        } else {
            self.mapped();
        }
        self.code.push_str(text);
        self.generated.advance(text);
        self.original.advance(original);
    }
}

fn starts_segment(previous: Option<char>, c: char) -> bool {
    if c.is_whitespace() {
        return false;
    }
    match previous {
        None => true,
        Some(previous) => {
            previous.is_whitespace() || !is_identifier_char(c) || !is_identifier_char(previous)
        }
    }
}

fn is_identifier_char(c: char) -> bool {
    c.is_alphanumeric() || c == '_' || c == '$'
}

pub fn apply(source: &str, path: &Path, edits: &[Edit]) -> (String, String) {
    let path = path.to_string_lossy();
    let mut builder = SourceMapBuilder::default();
    let source_id = builder.add_source_and_content(&path, source);
    let mut writer = Writer {
        code: String::with_capacity(source.len()),
        builder,
        source_id,
        generated: Position::default(),
        original: Position::default(),
    };
    let mut offset = 0usize;
    for edit in edits {
        let start = edit.span.start as usize;
        let end = edit.span.end as usize;
        writer.copy(&source[offset..start]);
        writer.replace(&source[start..end], &edit.text);
        offset = end;
    }
    writer.copy(&source[offset..]);
    let map = writer.builder.into_sourcemap().to_json_string();
    (writer.code, map)
}
