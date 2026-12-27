---
"@isbatak/ark-code-preview": minor
"@isbatak/ark-masonry": minor
"@isbatak/ark-search-input": minor
"@isbatak/ark-text-flip": minor
"@isbatak/ark-wheel-picker": minor
"@isbatak/zag-text-flip": patch
---

The React parts no longer need `@ark-ui/react`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.7`, so install
`@isbatak/ark-kit` and `@zag-js/react@next` next to them. Vue, Solid and Svelte are unchanged.

In React, the hooks and `RootProvider` now use `{ api, service }`: `useTextFlip().next()` is `useTextFlip().api.next()`.
The `<Part>BaseProps` types and the context providers such as `TextFlipProvider` are gone; use `RootProvider`.
`CodePreview.Preview` sets the direction through ark-kit's `LocaleProvider`.
