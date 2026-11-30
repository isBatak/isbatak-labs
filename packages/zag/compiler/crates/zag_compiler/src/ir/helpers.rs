use std::collections::HashMap;

use oxc_allocator::Allocator;
use oxc_ast::ast::{BindingPattern, Expression, ObjectPattern, Program};
use oxc_parser::Parser;
use oxc_span::SourceType;
use oxc_syntax::module_record::ImportImportName;

use crate::machine_loader::{ZAG_CORE, top_level_variables};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Helper {
    And,
    Or,
    Not,
    Choose,
}

#[derive(Debug, Default)]
pub struct Helpers {
    locals: HashMap<String, Helper>,
}

impl Helpers {
    pub fn get(&self, local: &str) -> Option<Helper> {
        self.locals.get(local).copied()
    }

    pub fn from_module(source: &str) -> Self {
        let allocator = Allocator::default();
        let parsed = Parser::new(&allocator, source, SourceType::mjs()).parse();
        let mut factories = HashMap::new();
        for entry in parsed.module_record.import_entries.iter() {
            if entry.module_request.name != ZAG_CORE {
                continue;
            }
            if let ImportImportName::Name(imported) = &entry.import_name {
                let factory = match imported.name.as_str() {
                    "createGuards" => Factory::Guards,
                    "setup" => Factory::Setup,
                    _ => continue,
                };
                factories.insert(entry.local_name.name.to_string(), factory);
            }
        }
        let mut helpers = Self::default();
        helpers.collect(&parsed.program, &mut factories);
        helpers
    }

    fn collect(&mut self, program: &Program<'_>, factories: &mut HashMap<String, Factory>) {
        for declaration in top_level_variables(program) {
            for declarator in declaration.declarations.iter() {
                let source = match &declarator.init {
                    Some(Expression::CallExpression(call)) if call.arguments.is_empty() => {
                        match &call.callee {
                            Expression::Identifier(callee) => {
                                factories.get(callee.name.as_str()).copied()
                            }
                            _ => None,
                        }
                    }
                    Some(Expression::Identifier(id)) => match factories.get(id.name.as_str()) {
                        Some(Factory::GuardsObject) => Some(Factory::Guards),
                        _ => None,
                    },
                    _ => None,
                };
                let Some(source) = source else {
                    continue;
                };
                match &declarator.id {
                    BindingPattern::ObjectPattern(pattern) => {
                        self.destructure(pattern, source, factories);
                    }
                    BindingPattern::BindingIdentifier(id) if source == Factory::Guards => {
                        factories.insert(id.name.to_string(), Factory::GuardsObject);
                    }
                    _ => {}
                }
            }
        }
    }

    fn destructure(
        &mut self,
        pattern: &ObjectPattern<'_>,
        source: Factory,
        factories: &mut HashMap<String, Factory>,
    ) {
        for property in pattern.properties.iter() {
            if property.computed {
                continue;
            }
            let Some(key) = property.key.static_name() else {
                continue;
            };
            match (source, key.as_ref(), &property.value) {
                (Factory::Guards, "and" | "or" | "not", BindingPattern::BindingIdentifier(id)) => {
                    let helper = match key.as_ref() {
                        "and" => Helper::And,
                        "or" => Helper::Or,
                        _ => Helper::Not,
                    };
                    self.locals.insert(id.name.to_string(), helper);
                }
                (Factory::Setup, "choose", BindingPattern::BindingIdentifier(id)) => {
                    self.locals.insert(id.name.to_string(), Helper::Choose);
                }
                (Factory::Setup, "guards", BindingPattern::BindingIdentifier(id)) => {
                    factories.insert(id.name.to_string(), Factory::GuardsObject);
                }
                (Factory::Setup, "guards", BindingPattern::ObjectPattern(nested)) => {
                    self.destructure(nested, Factory::Guards, factories);
                }
                _ => {}
            }
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Factory {
    Guards,
    Setup,
    GuardsObject,
}
