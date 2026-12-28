---
"@isbatak/ark-kit": minor
---

A `Menu.Root` inside another one is its submenu again: add the new `submenu()` trait to `createParts` and nest `Root`,
in React, Solid, Vue and Svelte.

**Breaking:** `useSubmenu` and the `parts` prop of `Root` and `RootProvider` are gone. Patch parts with `PartProps`.
