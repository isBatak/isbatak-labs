---
"@isbatak/panda-ds": minor
---

The positioner of color-picker, date-picker, hover-card, menu, popover, tooltip and tour sets its own `z-index`, which
Zag `2.0.0-next.9` no longer copies from the content. The menu recipe has a `list` slot for the scrolling list that
`next.9` expects inside the content.
