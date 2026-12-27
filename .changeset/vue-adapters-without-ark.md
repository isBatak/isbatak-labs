---
"@isbatak/ark-code-preview": minor
"@isbatak/ark-masonry": minor
"@isbatak/ark-search-input": minor
"@isbatak/ark-text-flip": minor
"@isbatak/ark-wheel-picker": minor
---

The Vue parts no longer need `@ark-ui/vue`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.7`, so install
`@isbatak/ark-kit` and `@zag-js/vue@next` next to them.

In Vue, the hooks and `RootProvider` now use `{ api, service }`, where `api` is a computed ref:
`useTextFlip().value.next()` is `useTextFlip().api.value.next()`. The hooks take `value` in place of `modelValue`;
`v-model` on `Root` works as before. The context providers such as `TextFlipProvider` and the `<Name>RootEmits` types
are gone; use `RootProvider` and `<Name>RootProps`.
