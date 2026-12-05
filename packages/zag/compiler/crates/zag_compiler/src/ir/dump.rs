use std::fmt::Write;

use oxc_span::Span;

use super::{
    ActionsIr, CleanupIr, EventIr, FunctionIr, GuardIr, InitialState, MachineIr, NamedFunctionIr,
    PropEntry,
};

impl MachineIr {
    pub fn dump(&self, source: &str) -> String {
        let text = |span: Span| {
            source[span.start as usize..span.end as usize]
                .split_whitespace()
                .collect::<Vec<_>>()
                .join(" ")
        };
        let params = |function: &FunctionIr| match function.params.as_slice() {
            [] => "()".to_string(),
            names => format!("({{ {} }})", names.join(", ")),
        };
        let entry = |entry: &PropEntry| {
            if entry.method {
                text(entry.property)
            } else {
                format!("{}: {}", entry.key, text(entry.value))
            }
        };
        let body = |function: &FunctionIr| {
            if function.concise {
                format!("=> {}", text(function.body))
            } else {
                text(function.body)
            }
        };
        let calls = |out: &mut String, indent: &str, function: &FunctionIr| {
            if !function.sends.is_empty() {
                let sends = function
                    .sends
                    .iter()
                    .map(|send| {
                        let types = send
                            .types
                            .as_ref()
                            .map_or_else(|| "dynamic".to_string(), |types| types.join(" | "));
                        match send.replaces {
                            Some(replaces) => format!("{types} replaces {}", text(replaces)),
                            None => types,
                        }
                    })
                    .collect::<Vec<_>>()
                    .join(", ");
                let _ = writeln!(out, "{indent}  sends: [{sends}]");
            }
            if !function.timers.is_empty() {
                let timers = function
                    .timers
                    .iter()
                    .map(|timer| {
                        let delay = timer.delay.map(&text).unwrap_or_default();
                        format!("{}({delay})", timer.kind.as_str())
                    })
                    .collect::<Vec<_>>()
                    .join(", ");
                let _ = writeln!(out, "{indent}  timers: [{timers}]");
            }
        };
        let named = |out: &mut String, indent: &str, functions: &[NamedFunctionIr]| {
            for named in functions {
                let _ = writeln!(
                    out,
                    "{indent}{}{} {}",
                    named.name,
                    params(&named.function),
                    body(&named.function)
                );
                calls(out, indent, &named.function);
            }
        };
        let mut out = String::new();

        match &self.initial_state {
            InitialState::Static { state, function } => {
                let _ = writeln!(out, "initialState{}: {state}", params(function));
            }
            InitialState::Dynamic { function } => {
                let _ = writeln!(out, "initialState{}: dynamic", params(function));
                let _ = writeln!(out, "  {}", text(function.span));
            }
        }

        if let Some(props) = &self.props {
            let _ = writeln!(out, "props{}:", params(&props.function));
            for statement in &props.prelude {
                let _ = writeln!(out, "  prelude: {}", text(*statement));
            }
            for prop in &props.defaults {
                let _ = writeln!(out, "  default {}", entry(prop));
            }
            if let Some(spread) = props.spread {
                let _ = writeln!(out, "  {}", text(spread));
            }
            for prop in &props.overrides {
                let _ = writeln!(out, "  override {}", entry(prop));
            }
        }

        if let Some(context) = &self.context {
            let _ = writeln!(out, "context{}:", params(&context.function));
            for statement in &context.prelude {
                let _ = writeln!(out, "  prelude: {}", text(*statement));
            }
            for bindable in &context.bindables {
                let _ = writeln!(out, "  {}:", bindable.key);
                for statement in &bindable.prelude {
                    let _ = writeln!(out, "    prelude: {}", text(*statement));
                }
                let fields = [
                    ("defaultValue", bindable.default_value),
                    ("value", bindable.value),
                    ("onChange", bindable.on_change),
                    ("isEqual", bindable.is_equal),
                    ("hash", bindable.hash),
                ];
                for (name, span) in fields {
                    if let Some(span) = span {
                        let _ = writeln!(out, "    {name}: {}", text(span));
                    }
                }
                if let Some(prop) = &bindable.controlled_by {
                    let _ = writeln!(out, "    controlled by prop \"{prop}\"");
                }
                if bindable.sync {
                    let _ = writeln!(out, "    sync");
                }
            }
        }

        if !self.on.is_empty() {
            let _ = writeln!(out, "on:");
            dump_events(&mut out, &self.on, "  ", &text);
        }

        if !self.computed.is_empty() {
            let _ = writeln!(out, "computed:");
            named(&mut out, "  ", &self.computed);
        }

        if let Some(refs) = &self.refs {
            let _ = writeln!(out, "refs{}:", params(&refs.function));
            for entry in &refs.entries {
                let _ = writeln!(out, "  {}: {}", entry.key, text(entry.value));
            }
        }

        if let Some(watch) = &self.watch {
            let _ = writeln!(out, "watch{}:", params(&watch.function));
            for track in &watch.tracks {
                let deps = track
                    .deps
                    .iter()
                    .map(|dep| text(*dep))
                    .collect::<Vec<_>>()
                    .join(", ");
                match &track.actions {
                    Some(actions) => {
                        let _ = writeln!(out, "  track [{deps}]: actions [{}]", actions.join(", "));
                    }
                    None => {
                        let _ = writeln!(out, "  track [{deps}]: {}", body(&track.callback));
                        calls(&mut out, "  ", &track.callback);
                    }
                }
            }
        }

        dump_lifecycle(&mut out, "", &self.entry, &self.exit, &self.effects, &text);

        let _ = writeln!(out, "states:");
        for state in &self.states {
            let _ = writeln!(out, "  {}:", state.name);
            if let Some(initial) = &state.initial {
                let _ = writeln!(out, "    initial: {initial}");
            }
            if !state.tags.is_empty() {
                let _ = writeln!(out, "    tags: [{}]", state.tags.join(", "));
            }
            dump_lifecycle(
                &mut out,
                "    ",
                &state.entry,
                &state.exit,
                &state.effects,
                &text,
            );
            if !state.on.is_empty() {
                let _ = writeln!(out, "    on:");
                dump_events(&mut out, &state.on, "      ", &text);
            }
        }
        let implementations = [
            ("guards", &self.implementations.guards),
            ("actions", &self.implementations.actions),
        ];
        for (kind, functions) in implementations {
            if !functions.is_empty() {
                let _ = writeln!(out, "{kind}:");
                named(&mut out, "  ", functions);
            }
        }
        if !self.implementations.effects.is_empty() {
            let _ = writeln!(out, "effects:");
            for effect in &self.implementations.effects {
                let _ = writeln!(
                    out,
                    "  {}{} {}",
                    effect.name,
                    params(&effect.function),
                    body(&effect.function)
                );
                calls(&mut out, "  ", &effect.function);
                match &effect.cleanup {
                    CleanupIr::None => {}
                    CleanupIr::Returned => {
                        let _ = writeln!(out, "    cleanup: returned");
                    }
                    CleanupIr::WatchEffect(watch_effect) => {
                        let deps = watch_effect
                            .deps
                            .iter()
                            .map(|dep| text(*dep))
                            .collect::<Vec<_>>()
                            .join(", ");
                        let returns = if watch_effect.setup_returns {
                            "returned"
                        } else {
                            "none"
                        };
                        let _ = writeln!(
                            out,
                            "    cleanup: watchEffect [{deps}], setup cleanup {returns}"
                        );
                    }
                }
            }
        }
        out
    }
}

fn dump_lifecycle(
    out: &mut String,
    indent: &str,
    entry: &ActionsIr,
    exit: &ActionsIr,
    effects: &[String],
    text: &dyn Fn(Span) -> String,
) {
    if !entry.is_empty() {
        let _ = writeln!(out, "{indent}entry: {}", actions_text(entry, text));
    }
    if !exit.is_empty() {
        let _ = writeln!(out, "{indent}exit: {}", actions_text(exit, text));
    }
    if !effects.is_empty() {
        let _ = writeln!(out, "{indent}effects: [{}]", effects.join(", "));
    }
}

pub(super) fn guard_text(guard: &GuardIr, text: &dyn Fn(Span) -> String) -> String {
    let list = |guards: &[GuardIr]| {
        guards
            .iter()
            .map(|guard| guard_text(guard, text))
            .collect::<Vec<_>>()
            .join(", ")
    };
    match guard {
        GuardIr::Named(name) => name.clone(),
        GuardIr::Inline(span) => text(*span),
        GuardIr::And(guards) => format!("and({})", list(guards)),
        GuardIr::Or(guards) => format!("or({})", list(guards)),
        GuardIr::Not(guard) => format!("not({})", guard_text(guard, text)),
    }
}

pub(super) fn actions_text(actions: &ActionsIr, text: &dyn Fn(Span) -> String) -> String {
    match actions {
        ActionsIr::List(names) => format!("[{}]", names.join(", ")),
        ActionsIr::Choose(choose) => {
            let branches = choose
                .branches
                .iter()
                .map(|branch| {
                    let actions = format!("[{}]", branch.actions.join(", "));
                    match &branch.guard {
                        Some(guard) => format!("guard {} => {actions}", guard_text(guard, text)),
                        None => actions,
                    }
                })
                .collect::<Vec<_>>()
                .join("; ");
            format!("choose({branches})")
        }
    }
}

fn dump_events(out: &mut String, events: &[EventIr], indent: &str, text: &dyn Fn(Span) -> String) {
    for event in events {
        let _ = writeln!(out, "{indent}{}:", event.event);
        for transition in &event.transitions {
            let mut parts = Vec::new();
            if let Some(guard) = &transition.guard {
                parts.push(format!("guard {}", guard_text(guard, text)));
            }
            if let Some(target) = &transition.target {
                parts.push(format!("target {target}"));
            }
            if transition.reenter {
                parts.push("reenter".to_string());
            }
            if !transition.actions.is_empty() {
                parts.push(format!(
                    "actions {}",
                    actions_text(&transition.actions, text)
                ));
            }
            let _ = writeln!(out, "{indent}  - {}", parts.join("; "));
        }
    }
}
