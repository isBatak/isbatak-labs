---
"@isbatak/ark-kit": minor
"@isbatak/ark-caliper": minor
"@isbatak/zag-caliper": minor
---

ark-kit no longer needs `@ark-ui/react`: it brings its own `ark` factory, `LocaleProvider`, `EnvironmentProvider` and
presence, and targets Zag `2.0.0-next.7`. `@isbatak/ark-kit/react/factory` has the factory alone, for server components.
A part with `scope` shares its props with the parts that name it in `from`, and every primitive gets a `Context`. That
part also gets a `<Part>Context` and a `use<Part>Context` hook. New traits: `eachPresence`, `eachCollapsible`, `mount`,
`fieldset`, `provideField` and `provideFieldset`. `presence` now animates each of its parts separately. `field` reads a
field built with `provideField` instead of Ark's, and drops `describe`, because the machines set `aria-describedby`
themselves.

A part takes the props its source lists as `<part>Props` without naming them in `props`, so `trigger: "button"` is
enough for `@zag-js/tabs`. A part's `fallback` gives the props to use outside the part in `from`, and `eachPresence`
takes several parts that share one `present`. `useComposedRefs` makes one ref of several. `Parts.createController` makes
a handle that reaches the api from outside `Root`. `hideMode="activity"` falls back to `hidden` where React has no
`Activity`, so the kit works on React 19.0 and `preact/compat`.
