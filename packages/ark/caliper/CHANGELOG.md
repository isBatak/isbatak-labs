# @isbatak/ark-caliper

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

- 3116517: ark-kit no longer needs `@ark-ui/react`: it brings its own `ark` factory, `LocaleProvider`,
  `EnvironmentProvider` and presence, and targets Zag `2.0.0-next.9`. `@isbatak/ark-kit/react/factory` has the factory
  alone, for server components. A part with `scope` shares its props with the parts that name it in `from`, and every
  primitive gets a `Context`. That part also gets a `<Part>Context` and a `use<Part>Context` hook. New traits:
  `eachPresence`, `eachCollapsible`, `mount`, `fieldset`, `provideField` and `provideFieldset`. `presence` now animates
  each of its parts separately. `field` reads a field built with `provideField` instead of Ark's, and drops `describe`,
  because the machines set `aria-describedby` themselves.

  A part takes the props its source lists as `<part>Props` without naming them in `props`, so `trigger: "button"` is
  enough for `@zag-js/tabs`. A part's `fallback` gives the props to use outside the part in `from`, and `eachPresence`
  takes several parts that share one `present`. `useComposedRefs` makes one ref of several. `Parts.createController`
  makes a handle that reaches the api from outside `Root`. `hideMode="activity"` falls back to `hidden` where React has
  no `Activity`, so the kit works on React 19.0 and `preact/compat`.

### Patch Changes

- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
- Updated dependencies [3116517]
  - @isbatak/ark-kit@0.2.0
  - @isbatak/zag-caliper@0.4.0

## 0.3.0

### Minor Changes

- 74d7d69: Radius mark: a dotted circle around the center of a curve, a thicker arc over the corner and a line from the
  center dot to the middle of the arc, with a `RadiusLabel` for the value. `angle` points it at the corner and `sweep`
  sets the arc. The subject is now isolated, so marks always draw above it.

### Patch Changes

- Updated dependencies [74d7d69]
  - @isbatak/zag-caliper@0.3.0
  - @isbatak/ark-kit@0.1.0

## 0.2.0

### Minor Changes

- a7c3b02: The overlay is a Zag machine. `connect(service, normalize)` replaces `connect(normalize)`, and it still runs
  without a service for marks drawn outside a `Root`. `props` and `splitProps` replace `rootProps` and `splitRootProps`,
  `Props` replaces `RootProps`, and `onOverlayChange` now receives `{ overlay }`. The api exposes `overlay`, `toggled`
  and `setOverlay`, and applies the motion defaults once the overlay has changed. The Ark parts are built with
  `@isbatak/ark-kit`.

### Patch Changes

- Updated dependencies [a7c3b02]
- Updated dependencies [a7c3b02]
  - @isbatak/ark-kit@0.1.0
  - @isbatak/zag-caliper@0.2.0

## 0.1.0

### Minor Changes

- 70fb14f: Add `IconGrid`: an icon keyline grid over a region, with the hatched trim area, a line per unit, center and
  eighth lines, and the circle, square and rectangle keylines. `units` sets the grid size (24 by default) and `trim` the
  trim width (2).
- c1c397b: Add opt-in motion, made entirely in CSS. A `Frame` with `animate="in"` or `"out"` plays its marks' `enter`
  and `exit` variants, timed by `order`, `exitOrder`, `delay`, `duration` and the frame's `stagger`. Pass `time` in
  seconds to hold the animations at that moment instead of playing them, for frame-by-frame renderers such as Remotion.
  `Dimension` and `Callout` support `enter="draw" | "fade"` and `exit="retract" | "fade"`.
- c9e7d9b: Add `OverlayTrigger`, an unstyled toggle button that shows and hides every mark in its `Root`. `Root` takes
  `overlay`, `defaultOverlay` and `onOverlayChange`, and sets `data-overlay="visible" | "hidden"`. The recipe fades
  outlines, hatches, dimensions, callouts, icon grids and legends out while it's hidden, and pins the trigger to the
  canvas's top-right corner. Style the trigger by putting your own button inside it with `asChild`. Once the overlay has
  changed, the root's frames animate in and out with it, so dimensions draw and retract; a dimension without `enter` or
  `exit` uses `draw` and `retract`. A frame's own `animate` still wins, and nothing animates on first render.
- 989830f: New Caliper packages for drawing specs over live UI: dimension lines, hatching, outlines and legends.

  - `@isbatak/zag-caliper`: the anatomy, span math and `connect(normalizeProps)` prop getters, for any framework.
  - `@isbatak/ark-caliper/react`: headless Ark UI parts with the `render` prop: `Root`, `Canvas`, `Caption`, `Frame`,
    `Subject`, `Dimension`, `DimensionLabel`, `Outline`, `Hatch`, `Callout`, `CalloutLabel`, `CalloutTitle`, `Legend`,
    `LegendItem` and `LegendSwatch`.
  - `@isbatak/panda-caliper`: the `caliper` slot recipe and preset. Bind the Ark parts to it with
    `createSlotRecipeContext`.

### Patch Changes

- Updated dependencies [70fb14f]
- Updated dependencies [c1c397b]
- Updated dependencies [c9e7d9b]
- Updated dependencies [989830f]
  - @isbatak/zag-caliper@0.1.0
