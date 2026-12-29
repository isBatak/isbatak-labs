---
"@isbatak/ark-kit": patch
---

React parts with presence play their exit animation again after React re-runs their effects, as Strict Mode and
`<Activity>` do. Before, they disappeared at once.
