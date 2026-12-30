---
"@isbatak/panda-ds": patch
---

The new `item` recipe replaces `actionItem`. It lays out media, a title, a description and actions. `variant` sets the
look of the current item (`subtle`, `solid` or `raised`) and `surface` the look at rest (`plain`, `subtle` or
`outline`).

To move over, use `surface="subtle"` for the old default look and `surface="plain"` for the old `plain` variant. Rename
the slots `startElement` to `media`, `label` to `content` with a `title` inside, and `endElement` and `controlElement`
to `actions`. An item only reacts to hover when it's an `a`, a `button` or has `role="button"`.
