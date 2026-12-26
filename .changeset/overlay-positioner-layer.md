---
"@isbatak/panda-ds": minor
---

The positioner of color-picker, date-picker, hover-card, menu, popover, tooltip and tour sets its own `z-index`, which
Zag `2.0.0-next.7` no longer copies from the content. The menu recipe has a `list` slot for the scrolling list that
`next.7` expects inside the content.
