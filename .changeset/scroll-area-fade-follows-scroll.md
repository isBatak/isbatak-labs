---
"@isbatak/panda-ds": patch
---

Scroll area `shadowOverflow` fades now follow the scroll position instead of switching on at once. Each edge's fade
slides in over the first 64px scrolled away from it and out over the last 64px before reaching it, keeping the same
gentle slope the whole way.
