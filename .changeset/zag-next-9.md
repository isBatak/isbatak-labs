---
"@isbatak/zag-caliper": minor
"@isbatak/zag-lit": minor
"@isbatak/zag-masonry": minor
"@isbatak/zag-swipeable-list": minor
"@isbatak/zag-text-flip": minor
"@isbatak/zag-video-player": minor
"@isbatak/zag-video-transcript": minor
"@isbatak/zag-wheel-picker": minor
---

The machines are built on Zag `2.0.0-next.9`. Update your `@zag-js/*` adapter to the same version, so the page has one
copy of Zag. `@zag-js/preact` now needs Preact 11, which no longer adds `px` to numbers in `style`: write
`height: "150px"` instead of `height: 150`.
