---
"@isbatak/ark-kit": patch
---

React parts with presence keep working after React re-runs their effects, as Strict Mode and `<Activity>` do. Before,
they disappeared without their exit animation, and one that closed inside a hidden `<Activity>` was still showing when
it came back.
