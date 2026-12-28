---
"@isbatak/svelte-ui": minor
---

The components no longer need `@ark-ui/svelte`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.9`. The hooks
return `{ api, service }`, so `useTabs()().value` is now `useTabs().api.value`; read `api` where you use it instead of
destructuring it. A `Context` takes its content as `{#snippet children(api)}`, with the api itself instead of a function
that returns it. `useLocaleContext()` returns the locale itself, not a function.

Zag also renamed some props. Steps take `items` and a `value` in place of `count`, `step` and `index`, so `bind:step` is
`bind:value`. The virtualizer takes `estimatedItemSize` and measures items by itself, so `measure` is gone. The image
cropper's `initialCrop` is `defaultCrop`, the floating panel's `getAnchorPosition` is `defaultPosition`, and `resume()`
on a marquee is `play()`. Progress takes `value` only: `defaultValue`, `bind:value` and `onValueChange` are gone.

In the form controls, a number input's `value` is a number and the new `HiddenInput` submits it. An editable's
`onValueChange` and `bind:value` run when an edit is saved, and its new `HiddenInput` submits the text. The tags input
submits one value per tag. The pin input's `type` is `validationType` and its `placeholder` goes on each input, the
rating's `allowHalf` is `step={0.5}`, and a file upload with `maxFiles` also needs `multiple`. The tags input takes
`bind:value` and `bind:inputValue`, the file upload `bind:acceptedFiles`, the editable `bind:edit` and a native select
`bind:value`.

In the overlays, `dismissable` replaces `closeOnInteractOutside` and `closeOnEscape`: pass `false`, or a function that
gets the `reason`. A drawer with `modal={false}` needs no other props. A tour goes back with the `previous` action, not
`prev`. The date picker's `isDateUnavailable` is `unavailable` and its `outsideDaySelectable` is
`allowOutsideDaySelection`. The combobox takes `autoHighlight` in place of `inputBehavior`, and its new `HiddenInput`
submits the value. `useListCollection().collection` is the collection itself, not a function, and so are the toast that
`Toaster` passes to its `children` and the actions `Tour.Actions` passes. `Menu.Content` holds its items in the new
`Menu.List`. The select, combobox and search input now take `bind:value`.

`Portal`, the hotkey hooks and the collection helpers are our own. `PresenceProvider` is now `providePresence`.

Every component keeps the attachments it is given, such as `{@attach}` and the ones `asChild` passes on.
