mod build;
mod dump;

use oxc_span::Span;

pub use build::{build_machine_ir, build_machine_ir_from_source};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MachineIr {
    pub config: Span,
    pub props: Option<PropsIr>,
    pub initial_state: InitialState,
    pub context: Option<ContextIr>,
    pub on: Vec<EventIr>,
    pub states: Vec<StateIr>,
}

impl MachineIr {
    pub fn state(&self, name: &str) -> Option<&StateIr> {
        self.states.iter().find(|state| state.name == name)
    }

    pub fn bindable(&self, key: &str) -> Option<&BindableIr> {
        self.context.as_ref().and_then(|context| {
            context
                .bindables
                .iter()
                .find(|bindable| bindable.key == key)
        })
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FunctionIr {
    pub span: Span,
    pub params: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PropsIr {
    pub function: FunctionIr,
    pub prelude: Vec<Span>,
    pub defaults: Vec<PropEntry>,
    pub spread: Option<Span>,
    pub overrides: Vec<PropEntry>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PropEntry {
    pub key: String,
    pub property: Span,
    pub value: Span,
    pub method: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum InitialState {
    Static { state: String, function: FunctionIr },
    Dynamic { function: FunctionIr },
}

impl InitialState {
    pub fn function(&self) -> &FunctionIr {
        match self {
            Self::Static { function, .. } | Self::Dynamic { function } => function,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ContextIr {
    pub function: FunctionIr,
    pub bindables: Vec<BindableIr>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BindableIr {
    pub key: String,
    pub span: Span,
    pub default_value: Option<Span>,
    pub value: Option<Span>,
    pub controlled_by: Option<String>,
    pub on_change: Option<Span>,
    pub is_equal: Option<Span>,
    pub hash: Option<Span>,
    pub sync: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct EventIr {
    pub event: String,
    pub transitions: Vec<TransitionIr>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TransitionIr {
    pub span: Span,
    pub target: Option<String>,
    pub actions: Vec<String>,
    pub guard: Option<GuardIr>,
    pub reenter: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum GuardIr {
    Named(String),
    Inline(Span),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StateIr {
    pub name: String,
    pub span: Span,
    pub on: Vec<EventIr>,
}
