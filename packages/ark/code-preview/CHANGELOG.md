# @isbatak/ark-code-preview

## 0.3.0

### Minor Changes

- e763e6e: **Breaking:** the React packages now need React 19.2 or later.

### Patch Changes

- Updated dependencies [e763e6e]
- Updated dependencies [e763e6e]
- Updated dependencies [e763e6e]
  - @isbatak/ark-kit@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [5d8fc62]
  - @isbatak/ark-kit@0.3.0

## 0.2.0

### Minor Changes

- 3116517: The React parts no longer need `@ark-ui/react`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.9`,
  so install `@isbatak/ark-kit` and `@zag-js/react@next` next to them.

  In React, the hooks and `RootProvider` now use `{ api, service }`: `useTextFlip().next()` is
  `useTextFlip().api.next()`. The `<Part>BaseProps` types and the context providers such as `TextFlipProvider` are gone;
  use `RootProvider`. `CodePreview.Preview` sets the direction through ark-kit's `LocaleProvider`.

- 3116517: The Solid parts need Solid 2 and no longer need `@ark-ui/solid`. They're built with `@isbatak/ark-kit`, so
  install `@isbatak/ark-kit`, `@solidjs/web` and `@zag-js/solid@next` next to them.

  In Solid, the hooks and `RootProvider` now use `{ api, service }`, where `api` is an accessor:
  `useTextFlip()().next()` is `useTextFlip().api().next()`.

- 3116517: The Svelte parts no longer need `@ark-ui/svelte`. They're built with `@isbatak/ark-kit` on Zag
  `2.0.0-next.9`, so install `@isbatak/ark-kit` and `@zag-js/svelte@next` next to them, with Svelte 5.29 or later.

  In Svelte, the hooks and `RootProvider` now use `{ api, service }`, where `api` is a getter: `useTextFlip()().next()`
  is `useTextFlip().api.next()`. Read `api` where you use it instead of destructuring it. A `Context` takes its content
  as `{#snippet children(api)}`, with the api itself instead of a function that returns it. `SearchInput.Root` takes
  `bind:value`. The context providers such as `TextFlipProvider` and the `<Part>BaseProps` types are gone; use
  `RootProvider`.

- 3116517: The Vue parts no longer need `@ark-ui/vue`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.9`, so
  install `@isbatak/ark-kit` and `@zag-js/vue@next` next to them.

  In Vue, the hooks and `RootProvider` now use `{ api, service }`, where `api` is a computed ref:
  `useTextFlip().value.next()` is `useTextFlip().api.value.next()`. The hooks take `value` in place of `modelValue`;
  `v-model` on `Root` works as before. The context providers such as `TextFlipProvider` and the `<Name>RootEmits` types
  are gone; use `RootProvider` and `<Name>RootProps`.

### Patch Changes

- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
  - @isbatak/ark-kit@0.2.0

## 0.1.0

### Minor Changes

- f464422: Add the code preview: Ark UI style parts for React, Solid, Vue and Svelte, built on Zag.js helpers, and a
  Panda CSS preset with its slot recipe. It frames a live example with a resizable stage, a source panel, and theme,
  direction and copy controls. The preview wraps its children in Ark's `LocaleProvider`, so the direction toggle flips
  Ark components inside it.
