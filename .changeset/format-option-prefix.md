---
"@isbatak/react-ui": minor
"@isbatak/solid-ui": minor
"@isbatak/svelte-ui": minor
"@isbatak/vue-ui": minor
---

**Breaking:** `Format.Number` and `Format.RelativeTime` take their `Intl` options with a `format` prefix: `style` is now
`formatStyle`, `currency` is `formatCurrency` and `numeric` is `formatNumeric`. In Vue, `style` crashed because Vue
treats it as CSS.
