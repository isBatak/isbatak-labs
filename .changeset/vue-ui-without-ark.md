---
"@isbatak/vue-ui": minor
---

Tabs, Collapsible, Toggle, ToggleGroup, Avatar, Progress and ProgressCircle run on `@isbatak/ark-kit` and Zag
`2.0.0-next.7`. Their hooks return `{ api, service }`, so `useTabs().value` is now `useTabs().api.value`, a computed
ref. Progress takes `value` only: `defaultValue`, `v-model` and `onValueChange` are gone in Zag.
