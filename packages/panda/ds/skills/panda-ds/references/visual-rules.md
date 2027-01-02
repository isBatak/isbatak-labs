# Visual rules

How an interface should look, whichever component or recipe you use. Follow every rule when you write or change UI.

## Align elements visually

Align what the eye sees, not the layout boxes. Padding is invisible, so two boxes that share an edge can still look
misaligned.

Pick one line for each side of a section, usually the left edge of its heading text. Then place each element by what is
visible at rest:

| Element                                       | What sits on the line | How                                                 |
| --------------------------------------------- | --------------------- | --------------------------------------------------- |
| Text                                          | The first letter      | No change                                           |
| Cards, trays and hover rows                   | The text inside       | Pull the container out by its own padding           |
| Badges, filled or outlined buttons and inputs | The shape's edge      | No change, even though the text inside starts later |
| Borderless buttons (`ghost`) and lone icons   | The label or the icon | Pull the button out, so its hover area goes past it |
| Rows that start with an icon                  | The icon              | Same as a hover row                                 |

### Cards, trays and hover rows

Give the container a negative margin equal to its padding. The text inside then starts where the heading starts, and the
background reaches past it on both sides.

```tsx
<Box px="6">
  <Text textStyle="lg">Projects</Text>
  <Box mx="-3">
    <NavLink px="3">Website</NavLink>
  </Box>
</Box>
```

If there's no room to pull the container out, as in a narrow drawer or a phone layout, indent the heading instead. The
space around the rows plus the padding inside a row should equal the space before the heading.

```tsx
<Drawer.Header ps="6" pe="3">
  <Drawer.Title>Menu</Drawer.Title>
  <CloseButton />
</Drawer.Header>
<Drawer.Body px="3">
  <NavLink px="3">Blog</NavLink>
</Drawer.Body>
```

The title and "Blog" both start 24px in (`6`, and `3` + `3`). The close button's hover area and the row background both
end 12px from the right edge.

Boxes stacked in one list share their outer edges. An input above padded rows, like a sidebar filter, lines up with the
row backgrounds, not with the row text.

### Borderless buttons and lone icons

Pull the button out by the space between its edge and what you see. For a `ghost` button that is its horizontal padding.
For an icon button it is half of the button's size minus the icon's size.

```tsx
<Text textStyle="lg">Projects</Text>
<Button variant="ghost" ms="-4">View all</Button>
<IconButton variant="ghost" ms="-2.5" aria-label="Filter">
  <Icon name="filter" />
</IconButton>
```

These are the values for `md`: 16px of padding, and a 20px icon in a 40px button. The button's 1px border leaves the
label 1px off, which is fine. Icons have some empty space inside their box, so pull one step further (`-3`) if the icon
still looks indented. Use `me` for a button at the end of a row.

### Buttons with an icon

An icon's box is wider than the icon you see, so the icon side of a button looks padded more than the label side. Keep
the button's padding even and pull the icon with the `iconPullStart` and `iconPullEnd` utilities. They take a positive
spacing token.

- Button, Badge and Timer already pull an icon marked with `data-icon-start` or `data-icon-end`. Don't add a second
  pull.
- In your own recipe, set it in `_iconStart` and `_iconEnd`. Outside a recipe, set it on the icon.
- Use about a fifth of the icon's size: `0.5` for a 16px icon, `1` for 20px and 24px.
- Use the same pull for every icon at one size, so the labels of stacked buttons share an edge.

```tsx
<Flex alignItems="center" gap="2" h="12" px="5" borderWidth="1px" rounded="l2">
  <Icon name="plus" size="md" iconPullStart="1" />
  New file
</Flex>
```

### Lopsided icons

A centered play triangle looks too far left, because most of its weight is on that side. Nudge shapes like this until
they look centered: `iconPullEnd` moves a centered icon right and `iconPullStart` moves it left, each by half of the
value.

```tsx
<IconButton rounded="full" aria-label="Play">
  <Icon name="play" iconPullEnd="1" />
</IconButton>
```

Leave even icons, like a plus or a close icon, centered.

### Check it in the browser

Use spacing tokens for every offset, then measure. Don't judge from the code.

1. Measure the left edge of each visible thing in the section: the text itself, the icon and the edges of filled or
   bordered shapes. An element's own box includes its padding, so measure text with a `Range`, and an icon by the shapes
   inside its `svg`:

   ```js
   const range = document.createRange()
   range.selectNodeContents(element)
   range.getBoundingClientRect().left
   ```

2. Compare them with the line, and fix anything more than 2px off.
3. Do the same for the right edges.
4. Repeat at a phone width, such as 390px. Check that nothing pulled out is cut off or makes the page scroll sideways.
