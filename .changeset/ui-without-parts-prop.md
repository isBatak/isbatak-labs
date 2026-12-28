---
"@isbatak/react-ui": minor
"@isbatak/solid-ui": minor
"@isbatak/svelte-ui": minor
"@isbatak/vue-ui": minor
---

**Breaking:** `Root` and `RootProvider` no longer take the `parts` prop. Set props on the parts themselves.

In React and Solid, a nested `Menu.Root` takes `controller`, which it ignored before.
