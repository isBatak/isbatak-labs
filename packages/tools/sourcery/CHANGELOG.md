# @isbatak/sourcery

## 0.3.0

### Minor Changes

- dbbade2: Add `panda.hotKey` to pick the key that switches to Panda mode (default `altKey`). Remapping `hotKeys` to
  include ⌥ used to turn Panda mode off silently; now you give it another key, and the dev server warns when the two
  clash.

## 0.2.3

### Patch Changes

- Fix crash when a module shadows the global `Symbol`.

## 0.2.2

### Patch Changes

- de6edc2: Stop tagging components that are `Fragment` at runtime: skip destructured defaults like
  `{ RowProvider = Fragment }`, and guard components taken from params, destructuring, props or hooks so the attribute
  is only added when they are not `Fragment`.

## 0.2.1

### Patch Changes

- cb84b36: Add the Sourcery logo to the README

## 0.2.0

### Minor Changes

- 3ef6e35: Add a Vite plugin at `@isbatak/sourcery/vite`, which adds the client to `index.html` unless `injectTo` is set

## 0.1.1

### Patch Changes

- 868e619: Fall back to `localhost` when a Content Security Policy blocks `127.0.0.1`, skip tags that alias `Fragment`,
  and strip sourcery's attributes from props spread onto a `Fragment`

## 0.1.0

### Minor Changes

- bca04d7: Add sourcery: hold a hotkey and click any element to open the JSX that rendered it. Ships a Next.js adapter
  for Turbopack and webpack on top of a bundler-agnostic core.
