---
"@isbatak/svelte-ui": minor
---

Every component without form or overlay state runs on `@isbatak/ark-kit` and Zag `2.0.0-next.7`. The hooks return
`{ api, service }`, so `useTabs()().value` is now `useTabs().api.value`; read `api` where you use it instead of
destructuring it. A `Context` takes its content as `{#snippet children(api)}`, with the api itself instead of a function
that returns it. `useLocaleContext()` returns the locale itself, not a function.

Zag also renamed some props. Steps take `items` and a `value` in place of `count`, `step` and `index`, so `bind:step` is
`bind:value`. The virtualizer takes `estimatedItemSize` and measures items by itself, so `measure` is gone. The image
cropper's `initialCrop` is `defaultCrop`, the floating panel's `getAnchorPosition` is `defaultPosition`, and `resume()`
on a marquee is `play()`. Progress takes `value` only: `defaultValue`, `bind:value` and `onValueChange` are gone. A
table of contents marks one active link unless you set `multiple`.

Every component keeps the attachments it is given, such as `{@attach}` and the ones `asChild` passes on.
