---
"@isbatak/panda-ds": minor
---

`bg` and `bgColor` take `currentBg`, the background of the nearest ancestor that set one, falling back to `bg`. Every
`bg` now also sets `--bg-currentcolor`. The outline tabs and timeline indicators use it to match the surface they sit
on.

Tabs and segment group pull `data-icon-start` and `data-icon-end` icons toward the item's edge at every size, like
button. The folder tabs variant draws the selected tab with `Tabs.Indicator`, so it slides between tabs. A new
`triggerLabel` slot gives the trigger's text a `4ch` minimum width, so short labels still make a comfortable tab. Line
tabs without a `Tabs.Indicator` underline the selected trigger in place. The subtle tabs indicator uses
`colorPalette.hover` and the enclosed track (tabs and segment group) `colorPalette.active`, so both tint whatever
surface they sit on. Plain tabs mark the selected trigger with text color only; set `--segment-indicator-bg` and
`--segment-indicator-shadow` to give the indicator a fill.
