---
"@isbatak/panda-ds": patch
---

The sidebar's indicator bar shows on the current nav item; the item used to clip it. The selected pill in `enclosed`
tabs and segment groups gets its small shadow, which pointed at a token that doesn't exist.

In dark mode that pill is now a light tint of the track behind it instead of the palette's `emphasized` color. Gray
looks almost the same; colored palettes get a softer pill.
