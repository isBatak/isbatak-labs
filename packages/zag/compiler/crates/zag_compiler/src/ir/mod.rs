mod build;
mod dump;
mod helpers;
mod statechart;

use oxc_span::Span;

pub use build::{build_machine_ir, build_machine_ir_from_source};
pub use statechart::{ChartBindable, ChartState, ChartTransition, Statechart};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MachineIr {
    pub config: Span,
    pub props: Option<PropsIr>,
    pub initial_state: InitialState,
    pub context: Option<ContextIr>,
    pub on: Vec<EventIr>,
    pub states: Vec<StateIr>,
    pub computed: Vec<NamedFunctionIr>,
    pub refs: Option<RefsIr>,
    pub watch: Option<WatchIr>,
    pub entry: ActionsIr,
    pub exit: ActionsIr,
    pub effects: Vec<String>,
    pub implementations: ImplementationsIr,
}

impl MachineIr {
    pub fn state(&self, name: &str) -> Option<&StateIr> {
        self.states.iter().find(|state| state.name == name)
    }

    pub fn has_compound_states(&self) -> bool {
        self.states.iter().any(|state| state.initial.is_some())
    }

    pub fn leaves(&self) -> impl Iterator<Item = &StateIr> {
        self.states.iter().filter(|state| state.initial.is_none())
    }

    pub fn chain(&self, path: &str) -> Vec<&StateIr> {
        let mut chain = Vec::new();
        let mut current = String::new();
        for segment in path.split('.') {
            if !current.is_empty() {
                current.push('.');
            }
            current.push_str(segment);
            match self.state(&current) {
                Some(state) => chain.push(state),
                None => break,
            }
        }
        chain
    }

    pub fn exit_enter(
        &self,
        from: &str,
        to: &str,
        reenter: bool,
    ) -> (Vec<&StateIr>, Vec<&StateIr>) {
        let previous = self.chain(from);
        let next = self.chain(to);
        let common = if reenter && from == to {
            0
        } else {
            previous
                .iter()
                .zip(&next)
                .take_while(|(a, b)| a.name == b.name)
                .count()
        };
        let exiting = previous[common..].iter().rev().copied().collect();
        let entering = next[common..].to_vec();
        (exiting, entering)
    }

    pub fn matching_leaves(&self, value: &str) -> Vec<&str> {
        let prefix = format!("{value}.");
        self.leaves()
            .filter(|state| state.name == value || state.name.starts_with(&prefix))
            .map(|state| state.name.as_str())
            .collect()
    }

    pub fn leaves_with_tag(&self, tag: &str) -> Vec<&str> {
        self.leaves()
            .filter(|leaf| {
                self.chain(&leaf.name)
                    .iter()
                    .any(|state| state.tags.iter().any(|candidate| candidate == tag))
            })
            .map(|state| state.name.as_str())
            .collect()
    }

    pub fn tags(&self) -> Vec<&str> {
        let mut tags: Vec<&str> = Vec::new();
        for state in &self.states {
            for tag in &state.tags {
                if !tags.contains(&tag.as_str()) {
                    tags.push(tag);
                }
            }
        }
        tags
    }

    pub fn resolve_initial(&self, path: &str) -> Option<String> {
        let mut resolved = path.to_string();
        let mut state = self.state(&resolved)?;
        while let Some(initial) = &state.initial {
            resolved = format!("{resolved}.{initial}");
            state = self.state(&resolved)?;
        }
        Some(resolved)
    }

    pub fn resolve_target(&self, source: Option<&str>, target: &str) -> Option<String> {
        if let Some(child) = target.strip_prefix('.') {
            return self.resolve_initial(&format!("{}.{child}", source?));
        }
        if !target.contains('.')
            && let Some(source) = source
        {
            let segments: Vec<&str> = source.split('.').collect();
            for index in (1..segments.len()).rev() {
                let candidate = format!("{}.{target}", segments[..index].join("."));
                if self.state(&candidate).is_some() {
                    return self.resolve_initial(&candidate);
                }
            }
        }
        self.resolve_initial(target)
    }

    pub fn computed(&self, name: &str) -> Option<&NamedFunctionIr> {
        self.computed.iter().find(|computed| computed.name == name)
    }

    pub fn handles_event(&self, event: &str) -> bool {
        self.on
            .iter()
            .chain(self.states.iter().flat_map(|state| state.on.iter()))
            .any(|handler| handler.event == event)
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
    pub body: Span,
    pub concise: bool,
    pub sends: Vec<SendIr>,
    pub timers: Vec<TimerIr>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SendIr {
    pub span: Span,
    pub event: Span,
    pub types: Option<Vec<String>>,
    pub replaces: Option<Span>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TimerKind {
    Timeout,
    Interval,
}

impl TimerKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Timeout => "setTimeout",
            Self::Interval => "setInterval",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TimerIr {
    pub span: Span,
    pub kind: TimerKind,
    pub delay: Option<Span>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NamedFunctionIr {
    pub name: String,
    pub property: Span,
    pub method: bool,
    pub function: FunctionIr,
}

#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct ImplementationsIr {
    pub guards: Vec<NamedFunctionIr>,
    pub actions: Vec<NamedFunctionIr>,
    pub effects: Vec<EffectIr>,
}

impl ImplementationsIr {
    pub fn guard(&self, name: &str) -> Option<&NamedFunctionIr> {
        self.guards.iter().find(|guard| guard.name == name)
    }

    pub fn action(&self, name: &str) -> Option<&NamedFunctionIr> {
        self.actions.iter().find(|action| action.name == name)
    }

    pub fn effect(&self, name: &str) -> Option<&EffectIr> {
        self.effects.iter().find(|effect| effect.name == name)
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct EffectIr {
    pub name: String,
    pub property: Span,
    pub method: bool,
    pub function: FunctionIr,
    pub cleanup: CleanupIr,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum CleanupIr {
    None,
    Returned,
    WatchEffect(WatchEffectIr),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct WatchEffectIr {
    pub span: Span,
    pub deps: Vec<Span>,
    pub setup: FunctionIr,
    pub setup_returns: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RefsIr {
    pub function: FunctionIr,
    pub entries: Vec<RefEntry>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RefEntry {
    pub key: String,
    pub value: Span,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct WatchIr {
    pub function: FunctionIr,
    pub tracks: Vec<TrackIr>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TrackIr {
    pub span: Span,
    pub deps: Vec<Span>,
    pub callback: FunctionIr,
    pub actions: Option<Vec<String>>,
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
    pub prelude: Vec<Span>,
    pub bindables: Vec<BindableIr>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BindableIr {
    pub key: String,
    pub span: Span,
    pub prelude: Vec<Span>,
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
    pub actions: ActionsIr,
    pub guard: Option<GuardIr>,
    pub reenter: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum GuardIr {
    Named(String),
    Inline(Span),
    And(Vec<GuardIr>),
    Or(Vec<GuardIr>),
    Not(Box<GuardIr>),
}

impl GuardIr {
    pub fn names(&self) -> Vec<&str> {
        match self {
            Self::Named(name) => vec![name.as_str()],
            Self::Inline(_) => Vec::new(),
            Self::And(guards) | Self::Or(guards) => guards.iter().flat_map(Self::names).collect(),
            Self::Not(guard) => guard.names(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ActionsIr {
    List(Vec<String>),
    Choose(ChooseIr),
}

impl Default for ActionsIr {
    fn default() -> Self {
        Self::List(Vec::new())
    }
}

impl ActionsIr {
    pub fn is_empty(&self) -> bool {
        match self {
            Self::List(actions) => actions.is_empty(),
            Self::Choose(_) => false,
        }
    }

    pub fn names(&self) -> Vec<&str> {
        match self {
            Self::List(actions) => actions.iter().map(String::as_str).collect(),
            Self::Choose(choose) => choose
                .branches
                .iter()
                .flat_map(|branch| branch.actions.iter().map(String::as_str))
                .collect(),
        }
    }

    pub fn guards(&self) -> Vec<&GuardIr> {
        match self {
            Self::List(_) => Vec::new(),
            Self::Choose(choose) => choose
                .branches
                .iter()
                .filter_map(|branch| branch.guard.as_ref())
                .collect(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChooseIr {
    pub span: Span,
    pub branches: Vec<ChooseBranchIr>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChooseBranchIr {
    pub span: Span,
    pub guard: Option<GuardIr>,
    pub actions: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StateIr {
    pub name: String,
    pub span: Span,
    pub initial: Option<String>,
    pub on: Vec<EventIr>,
    pub tags: Vec<String>,
    pub entry: ActionsIr,
    pub exit: ActionsIr,
    pub effects: Vec<String>,
}
