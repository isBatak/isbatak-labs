# @isbatak/zag-text-flip

## 0.2.0

### Minor Changes

- 3116517: The machines are built on Zag `2.0.0-next.9`. Update your `@zag-js/*` adapter to the same version, so the
  page has one copy of Zag. `@zag-js/preact` now needs Preact 11, which no longer adds `px` to numbers in `style`: write
  `height: "150px"` instead of `height: 150`.

### Patch Changes

- 3116517: The React parts no longer need `@ark-ui/react`. They're built with `@isbatak/ark-kit` on Zag `2.0.0-next.9`,
  so install `@isbatak/ark-kit` and `@zag-js/react@next` next to them.

  In React, the hooks and `RootProvider` now use `{ api, service }`: `useTextFlip().next()` is
  `useTextFlip().api.next()`. The `<Part>BaseProps` types and the context providers such as `TextFlipProvider` are gone;
  use `RootProvider`. `CodePreview.Preview` sets the direction through ark-kit's `LocaleProvider`.

## 0.1.0

### Minor Changes

- 5c61b24: Add the text flip machine, Ark UI style components for React, Solid, Vue and Svelte, and a Panda CSS recipe.
