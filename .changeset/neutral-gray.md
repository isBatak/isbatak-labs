---
"@isbatak/panda-ds": minor
---

Neutral gray ramp: `gray.*` and `black` drop the blue cast, the light steps (100 to 300) are closer together, and every
`gray.*.alpha` now matches its solid step (black over white for 25 to 500, white over `gray.975` for 600 to 950), so
hover, active and selected fills read lighter and stay neutral next to a colored accent.
