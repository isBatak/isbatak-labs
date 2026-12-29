---
"@isbatak/react-ui": minor
"@isbatak/solid-ui": minor
"@isbatak/svelte-ui": minor
"@isbatak/vue-ui": minor
---

**Breaking:** the `style` prop of `Format.Number` and `Format.RelativeTime` is now `formatStyle`. In Vue, `style`
crashed because Vue treats it as CSS.
