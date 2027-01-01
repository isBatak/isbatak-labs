# Visual rules

How an interface should look, whichever component or recipe you use. Follow every rule when you write or change UI.

## Align elements visually

Line up the edges people see, not the edges of the layout boxes. Padding is invisible, so two boxes that share an edge
can still look misaligned.

- **Text lines up with text.** A heading starts at the same x as the labels below it, even when those labels sit inside
  padded rows.
- **Boxes line up with boxes.** Row backgrounds, input borders and filled buttons share the same outer edges.
- **Icons count as text.** When a row starts with an icon, the icon lines up with the heading.

Padding usually fixes it: the space around the rows plus the padding inside a row should equal the space before the
heading.

```tsx
<Drawer.Header ps="6" pe="3">
  <Drawer.Title>Menu</Drawer.Title>
  <CloseButton />
</Drawer.Header>
<Drawer.Body px="3">
  <NavLink px="3">Blog</NavLink>
</Drawer.Body>
```

The title and "Blog" both start 24px in (`6`, and `3` + `3`). The close button and the row background both end 12px from
the right edge.

Check it in a browser: draw a vertical line from the first letter of the heading. The text and icons below should start
on it.
