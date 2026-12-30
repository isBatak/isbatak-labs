---
"@isbatak/panda-ds": patch
---

Pressed colors show again. `_hover` came after `_active` in the CSS and covered it, so `outline` and `ghost` buttons,
list options and nav items looked the same pressed as hovered.

Selected rows in tree view and JSON tree view use a transparent tint that is stronger than hover, so they show on any
background in light and dark mode. Pressing a row no longer changes its color. `solid`, `subtle` and `surface` buttons
get a pressed color too.

In tree view and JSON tree view, the selected color fades out of the old row and into the new one.
