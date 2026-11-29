---
"@isbatak/panda-ds": minor
---

`_hover` and `_active`, and their `group` and `peer` variants, skip disabled elements, so recipes no longer need
`:not([data-disabled])` guards. `_hover` only applies on devices that can hover, so touch screens don't keep a hover
state after a tap, and `_active` skips elements whose popup is open (`[data-state=open]`).
