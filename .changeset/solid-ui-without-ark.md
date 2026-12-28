---
"@isbatak/solid-ui": minor
---

The components need Solid 2 and no longer need `@ark-ui/solid`. They're built with `@isbatak/ark-kit` on Zag
`2.0.0-next.9`. The hooks return `{ api, service }`, where `api` is an accessor: `useTabs()().value` is
`useTabs().api().value`. `Stack`'s `separator` takes a function that returns the element, since each gap needs its own.
