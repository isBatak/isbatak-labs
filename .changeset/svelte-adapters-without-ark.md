---
"@isbatak/ark-code-preview": minor
"@isbatak/ark-masonry": minor
"@isbatak/ark-search-input": minor
"@isbatak/ark-text-flip": minor
"@isbatak/ark-wheel-picker": minor
---

The Svelte parts no longer need `@ark-ui/svelte`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.7`, so
install `@isbatak/ark-kit` and `@zag-js/svelte@next` next to them, with Svelte 5.29 or later.

In Svelte, the hooks and `RootProvider` now use `{ api, service }`, where `api` is a getter: `useTextFlip()().next()` is
`useTextFlip().api.next()`. Read `api` where you use it instead of destructuring it. A `Context` takes its content as
`{#snippet children(api)}`, with the api itself instead of a function that returns it. `SearchInput.Root` takes
`bind:value`. The context providers such as `TextFlipProvider` and the `<Part>BaseProps` types are gone; use
`RootProvider`.
