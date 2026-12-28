# @isbatak/zag-lit

## 0.2.0

### Minor Changes

- 3116517: The machines are built on Zag `2.0.0-next.9`. Update your `@zag-js/*` adapter to the same version, so the
  page has one copy of Zag. `@zag-js/preact` now needs Preact 11, which no longer adds `px` to numbers in `style`: write
  `height: "150px"` instead of `height: 150`.

## 0.1.0

### Minor Changes

- 0e5e895: Add `@isbatak/zag-lit`, a Lit adapter for Zag v2 with a `MachineController`, `spread` directive and
  `normalizeProps`.
