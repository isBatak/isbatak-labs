---
"@isbatak/ark-code-preview": minor
"@isbatak/ark-masonry": minor
"@isbatak/ark-search-input": minor
"@isbatak/ark-text-flip": minor
"@isbatak/ark-wheel-picker": minor
---

The Solid parts need Solid 2 and no longer need `@ark-ui/solid`. They're built with `@isbatak/ark-kit`, so install
`@isbatak/ark-kit`, `@solidjs/web` and `@zag-js/solid@next` next to them.

In Solid, the hooks and `RootProvider` now use `{ api, service }`, where `api` is an accessor: `useTextFlip()().next()`
is `useTextFlip().api().next()`.
