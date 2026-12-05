use oxc_span::Span;
use serde::Serialize;

use super::dump::{actions_text, guard_text};
use super::{ActionsIr, EventIr, InitialState, MachineIr};

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Statechart {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub initial: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub entry: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub exit: Option<String>,
    pub effects: Vec<String>,
    pub states: Vec<ChartState>,
    pub transitions: Vec<ChartTransition>,
    pub bindables: Vec<ChartBindable>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ChartState {
    pub name: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub parent: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub initial: Option<String>,
    pub tags: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub entry: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub exit: Option<String>,
    pub effects: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ChartTransition {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub source: Option<String>,
    pub event: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub target: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub guard: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub actions: Option<String>,
    pub reenter: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ChartBindable {
    pub key: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub controlled_by: Option<String>,
    pub on_change: bool,
}

impl MachineIr {
    pub fn statechart(&self, source: &str) -> Statechart {
        let text = |span: Span| {
            source[span.start as usize..span.end as usize]
                .split_whitespace()
                .collect::<Vec<_>>()
                .join(" ")
        };
        let actions =
            |actions: &ActionsIr| (!actions.is_empty()).then(|| actions_text(actions, &text));
        let mut transitions = Vec::new();
        let mut push = |source: Option<&str>, events: &[EventIr]| {
            for event in events {
                for transition in &event.transitions {
                    transitions.push(ChartTransition {
                        source: source.map(str::to_string),
                        event: event.event.clone(),
                        target: transition.target.as_ref().map(|target| {
                            self.resolve_target(source, target)
                                .unwrap_or_else(|| target.clone())
                        }),
                        guard: transition
                            .guard
                            .as_ref()
                            .map(|guard| guard_text(guard, &text)),
                        actions: actions(&transition.actions),
                        reenter: transition.reenter,
                    });
                }
            }
        };
        push(None, &self.on);
        for state in &self.states {
            push(Some(&state.name), &state.on);
        }
        Statechart {
            initial: match &self.initial_state {
                InitialState::Static { state, .. } => {
                    Some(self.resolve_initial(state).unwrap_or_else(|| state.clone()))
                }
                InitialState::Dynamic { .. } => None,
            },
            entry: actions(&self.entry),
            exit: actions(&self.exit),
            effects: self.effects.clone(),
            states: self
                .states
                .iter()
                .map(|state| ChartState {
                    name: state.name.clone(),
                    parent: state
                        .name
                        .rsplit_once('.')
                        .map(|(parent, _)| parent.to_string()),
                    initial: state.initial.clone(),
                    tags: state.tags.clone(),
                    entry: actions(&state.entry),
                    exit: actions(&state.exit),
                    effects: state.effects.clone(),
                })
                .collect(),
            transitions,
            bindables: self
                .context
                .iter()
                .flat_map(|context| &context.bindables)
                .map(|bindable| ChartBindable {
                    key: bindable.key.clone(),
                    controlled_by: bindable.controlled_by.clone(),
                    on_change: bindable.on_change.is_some(),
                })
                .collect(),
        }
    }
}
