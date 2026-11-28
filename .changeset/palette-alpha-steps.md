---
"@isbatak/panda-ds": minor
---

Every palette step has an alpha twin, `colors.<palette>.<step>.alpha`, that renders exactly as the opaque step over the
page background: steps up to `500` over the light page, darker steps over the dark page. `{colors.gray.100}` still
resolves to the opaque color. The semantic `subtle`, `muted` and `emphasized` tokens gain an `alpha` twin built on them
(`colorPalette.subtle.alpha`), which on other surfaces tints by the same amount instead of disappearing.
`scripts/alpha-colors.mts` recomputes the twins from the hex palette.
