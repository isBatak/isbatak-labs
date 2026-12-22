---
"@isbatak/panda-ds": minor
---

The slider's `field` variant puts the label and value above a gray track, the same gray as `capsule`, and draws the
range as a raised white card with the `glaze` shadow and a grip at each thumb, tinted when `colorPalette` is set on
`Slider.Root`, for a single value or a range. Its thumbs have no width, so they render in the same place on the server
and in the browser instead of shifting after mount. `marks` labels stay visible under the track. `Slider.ValueText`
looks the same in every variant.

Clicking the track glides the thumb and range to the new value instead of jumping; dragging a thumb still follows the
pointer directly, and reduced motion turns the glide off.
