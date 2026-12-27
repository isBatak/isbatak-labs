---
"@isbatak/vue-ui": minor
---

The components no longer need `@ark-ui/vue`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.7`. The hooks
return `{ api, service }`, so `useTabs().value` is now `useTabs().api.value`, a computed ref. Progress takes `value`
only: `defaultValue`, `v-model` and `onValueChange` are gone in Zag.

Zag also renamed some props. Steps take `items` and a `value` in place of `count`, `step` and `index`. The virtualizer
takes `estimatedItemSize` and measures items by itself, so `measure` is gone. The image cropper's `initialCrop` is
`defaultCrop`, the floating panel's `getAnchorPosition` is `defaultPosition`, and `resume()` on a marquee is `play()`.

In the form controls, a number input's `value` is a number and the new `HiddenInput` submits it. An editable's
`onValueChange` and `v-model` run when an edit is saved, and its new `HiddenInput` submits the text. The tags input
submits one value per tag. The pin input's `type` is `validationType` and its `placeholder` goes on each input, the
rating's `allowHalf` is `:step="0.5"`, and a file upload with `maxFiles` also needs `multiple`.

In the overlays, `dismissable` replaces `closeOnInteractOutside` and `closeOnEscape`: pass `false`, or a function that
gets the `reason`. A drawer with `:modal="false"` needs no other props. A tour goes back with the `previous` action, not
`prev`. The date picker's `isDateUnavailable` is `unavailable` and its `outsideDaySelectable` is
`allowOutsideDaySelection`. The combobox takes `autoHighlight` in place of `inputBehavior`, and its new `HiddenInput`
submits the value. A tooltip stays open while the pointer is on it.
