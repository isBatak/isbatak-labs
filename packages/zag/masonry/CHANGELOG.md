# @isbatak/zag-masonry

## 0.3.0

### Minor Changes

- 3116517: The machines are built on Zag `2.0.0-next.9`. Update your `@zag-js/*` adapter to the same version, so the
  page has one copy of Zag. `@zag-js/preact` now needs Preact 11, which no longer adds `px` to numbers in `style`: write
  `height: "150px"` instead of `height: 150`.

## 0.2.0

### Minor Changes

- dc7bb63: Replace the masonry state machine with `createMasonry`, a small controller that measures the items and
  reports the layout, following the approach in Zag's "Build a wheel picker" post. Your framework now keeps the layout
  in its own state.

## 0.1.0

### Minor Changes

- 63e068c: Add the masonry machine, Ark UI style components for React, Solid, Vue and Svelte, and a Panda CSS recipe.
