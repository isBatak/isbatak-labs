---
"@isbatak/panda-ds": patch
"@isbatak/panda-theme-analog": patch
"@isbatak/panda-caliper": patch
"@isbatak/panda-code-preview": patch
"@isbatak/panda-video-player": patch
"@isbatak/panda-video-transcript": patch
"@isbatak/panda-wheel-picker": patch
"@isbatak/panda-studio": patch
---

Recipes use Panda conditions such as `_hidden`, `_selected` and `_icon` instead of raw selectors, so their states also
match the other attributes those conditions cover, like `data-hidden`.
