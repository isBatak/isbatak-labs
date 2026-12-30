# @isbatak/ark-wheel-picker

## 0.5.0

### Minor Changes

- e763e6e: **Breaking:** the React packages now need React 19.2 or later.

### Patch Changes

- Updated dependencies [e763e6e]
- Updated dependencies [e763e6e]
- Updated dependencies [e763e6e]
  - @isbatak/ark-kit@0.4.0

## 0.4.1

### Patch Changes

- Updated dependencies [5d8fc62]
  - @isbatak/ark-kit@0.3.0

## 0.4.0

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
- Updated dependencies [3116517]
  - @isbatak/ark-kit@0.2.0
  - @isbatak/zag-wheel-picker@0.3.0

## 0.3.0

### Minor Changes

- 707f26b: Rebuild the wheel picker on native scroll snapping, following the approach in Zag's "Build a wheel picker"
  post. The state machine, collection, 3D drum and highlight item parts are gone. Use `createWheelPicker` with plain
  `items`, `loop`, `itemHeight` and `visibleCount`. Compatible with Zag 2 and Ark UI 6.

### Patch Changes

- Updated dependencies [707f26b]
  - @isbatak/zag-wheel-picker@0.2.0

## 0.2.0

### Minor Changes

- a9582e5: The React components now take `ref` as a prop instead of using `forwardRef`, and require React 19.

## 0.1.2

### Patch Changes

- 1ffd36a: Fix the Vue `RootProvider` crashing when given the value of `useWheelPicker` in a template. It now takes the
  unwrapped API, like Ark UI's own providers.

## 0.1.1

### Patch Changes

- 405668d: Stop React from warning about `key` being spread into JSX when rendering keyed `Item` and `HighlightItem`
  parts

## 0.1.0

### Minor Changes

- d146825: Publish the Ark UI style wheel-picker components for React, Solid, Vue and Svelte.

### Patch Changes

- Updated dependencies [9e4a463]
  - @isbatak/zag-wheel-picker@0.1.0
