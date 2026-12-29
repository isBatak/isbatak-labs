---
"@isbatak/vue-ui": patch
---

`use-grouping` on `Format.Number` and `with-seconds` on `Format.Time` now turn the option on when written without a
value. Before, they turned it off.
