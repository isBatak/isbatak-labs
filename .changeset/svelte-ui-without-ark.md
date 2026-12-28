---
"@isbatak/svelte-ui": minor
---

Tabs, Collapsible, Toggle, ToggleGroup, Avatar, Progress and ProgressCircle run on `@isbatak/ark-kit` and Zag
`2.0.0-next.7`. Their hooks return `{ api, service }`, so `useTabs()().value` is now `useTabs().api.value`; read `api`
where you use it instead of destructuring it. `useLocaleContext()` returns the locale itself, not a function. Progress
takes `value` only: `defaultValue`, `bind:value` and `onValueChange` are gone in Zag.

Every component keeps the attachments it is given, such as `{@attach}` and the ones `asChild` passes on.
