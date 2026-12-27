---
"@isbatak/vue-ui": minor
---

Every component except the form controls and overlays runs on `@isbatak/ark-kit` and Zag `2.0.0-next.7`. Their hooks
return `{ api, service }`, so `useTabs().value` is now `useTabs().api.value`, a computed ref. Progress takes `value`
only: `defaultValue`, `v-model` and `onValueChange` are gone in Zag.

Zag also renamed some props. Steps take `items` and a `value` in place of `count`, `step` and `index`. The virtualizer
takes `estimatedItemSize` and measures items by itself, so `measure` is gone. The image cropper's `initialCrop` is
`defaultCrop`, the floating panel's `getAnchorPosition` is `defaultPosition`, and `resume()` on a marquee is `play()`.
