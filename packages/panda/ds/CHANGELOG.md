# @isbatak/panda-ds

## 1.3.4

### Patch Changes

- 608f3af: Expand the visual rules for coding agents: how to align cards, hover rows, badges, inputs, borderless buttons
  and lone icons, when to pull an icon, and how to measure the result in a browser

## 1.3.3

### Patch Changes

- 25daaab: Show the current link in `navigation-menu` dropdowns in dark mode
- 7b654ee: Show `subtle` fields on any background by giving them a transparent fill, which follows `colorPalette`

## 1.3.2

### Patch Changes

- 2fda7b7: Add visual rules for coding agents, and an `agentRules` plugin from `@isbatak/panda-ds/agents` that links the
  package's guides in your `AGENTS.md`
- 1d720ef: Make the `drawer` grabber indicator narrower and move it closer to the edge
- 5331ad6: Show text fields at 16px or larger below the `lg` breakpoint, so iOS doesn't zoom in on focus. Adds the
  `field.xs` and `field.sm` font size tokens and text styles
- 178f465: Describe when to use the `raised` variant of `item`, `tree-view` and `sidebar`, and when to use `subtle` or
  `indicator` instead

## 1.3.1

### Patch Changes

- e763e6e: The sidebar's indicator bar shows on the current nav item; the item used to clip it. The selected pill in
  `enclosed` tabs and segment groups gets its small shadow, which pointed at a token that doesn't exist.

  In dark mode that pill is now a light tint of the track behind it instead of the palette's `emphasized` color. Gray
  looks almost the same; colored palettes get a softer pill.

- e763e6e: The new `item` recipe replaces `actionItem`. It lays out media, a title, a description and actions. `variant`
  sets the look of the current item (`subtle`, `solid` or `raised`) and `surface` the look at rest (`plain`, `subtle` or
  `outline`).

  To move over, use `surface="subtle"` for the old default look and `surface="plain"` for the old `plain` variant.
  Rename the slots `startElement` to `media`, `label` to `content` with a `title` inside, and `endElement` and
  `controlElement` to `actions`. An item only reacts to hover when it's an `a`, a `button` or has `role="button"`.

- e763e6e: Pressed colors show again. `_hover` came after `_active` in the CSS and covered it, so `outline` and `ghost`
  buttons, list options and nav items looked the same pressed as hovered.

  Selected rows in tree view and JSON tree view use a transparent tint that is stronger than hover, so they show on any
  background in light and dark mode. Pressing a row no longer changes its color. `solid`, `subtle` and `surface` buttons
  get a pressed color too.

  In tree view and JSON tree view, the selected color fades out of the old row and into the new one.

- e763e6e: Tree view has a `raised` variant and sidebar an `itemVariant="raised"` option, which show the current item
  with a white fill and a small shadow, for navigation on a tinted background. Both use the new `fill.raised` layer
  style. The defaults look the same as before.
- e763e6e: Recipes use Panda conditions such as `_hidden`, `_selected` and `_icon` instead of raw selectors, so their
  states also match the other attributes those conditions cover, like `data-hidden`.
- e763e6e: Icons in a tree view node are muted by default, and follow the text color when the node is selected in the
  `solid` variant. A `color` on the icon still wins.
- e763e6e: Eight new recipes: `autocomplete`, `queryInput`, `gridList`, `meter`, `numberFlow`, `scrollPicker`, `toolbar`
  and `timeInput`.

  `datePicker` has a `dateInput` slot, so a segmented date input can take the place of its text input.

## 1.3.0

### Minor Changes

- 3116517: The positioner of color-picker, date-picker, hover-card, menu, popover, tooltip and tour sets its own
  `z-index`, which Zag `2.0.0-next.9` no longer copies from the content. The menu recipe has a `list` slot for the
  scrolling list that `next.9` expects inside the content.

### Patch Changes

- 3116517: Generate `styled-system` with Panda 2.8.0. The CSS is the same. The SVG `d` style prop now has its own
  `svg-d` class, so it no longer clashes with `display`.
- 3116517: The tabs and segment group indicator sets its own transition, which Zag `2.0.0-next.9` no longer does.
- 3116517: A select or combobox whose items are in `Select.List` or `Combobox.List` looks and scrolls right: the select
  list no longer shows the browser's focus outline, and the combobox list scrolls to the item the arrow keys highlight.
- 3116517: Overlapping toasts stack in CSS perspective: the further back a toast is, the less it shrinks and moves. In a
  long stack they used to shrink to nothing and then flip upside down.
- 3116517: Toasts below the `md` breakpoint fill the width between the viewport offsets. They were as narrow as their
  padding.

## 1.2.0

### Minor Changes

- aa88d90: Button has a `3xs` size: 20px tall, for small inline actions such as a close button inside a tab. Icons stay
  at the `2xs` size, 14px.
- b1d2b09: Neutral gray ramp: `gray.*` and `black` drop the blue cast, the light steps (100 to 300) are closer together,
  and every `gray.*.alpha` now matches its solid step (black over white for 25 to 500, white over `gray.975` for 600 to
  950), so hover, active and selected fills read lighter and stay neutral next to a colored accent.
- a58e1b1: Every input label shares one style, exported from the theme as `fieldLabel`: the `label` text style in `fg`,
  laid out as a flex row so an icon or badge sits beside it, and dimmed when disabled unless the whole control already
  is. Angle slider, clipboard, color picker, combobox, date input, date picker, editable, field, file upload, listbox,
  number input, number stepper input, password input, pin input, radio group, rating group, search input, segment group,
  select, signature pad, slider and tags input use it, as do analog's select and radio group.
- a58e1b1: The slider's `field` variant puts the label and value above a gray track, the same gray as `capsule`, and
  draws the range as a raised white card with the `glaze` shadow and a grip at each thumb, tinted when `colorPalette` is
  set on `Slider.Root`, for a single value or a range. Its thumbs have no width, so they render in the same place on the
  server and in the browser instead of shifting after mount. `marks` labels stay visible under the track.
  `Slider.ValueText` looks the same in every variant.

  Clicking the track glides the thumb and range to the new value instead of jumping; dragging a thumb still follows the
  pointer directly, and reduced motion turns the glide off.

- aa88d90: Tabs have a `separator` slot: a thin line to put between triggers. It hides next to the selected tab, on both
  sides.

### Patch Changes

- 8bf23fb: Folder tabs: the selected tab curves into the panel with inverted corners on both sides.
- 9ed10c8: Folder tabs: the panel corner beside the first tab squares off when that tab is selected, and with `fitted`
  or `justify="end"` the last tab does the same. The corner and the curve into the panel animate together.
- aa88d90: Scroll area `shadowOverflow` fades now follow the scroll position instead of switching on at once. Each
  edge's fade slides in over the first 64px scrolled away from it and out over the last 64px before reaching it, keeping
  the same gentle slope the whole way.

## 1.1.0

### Minor Changes

- 4f09490: `_hover` and `_active`, and their `group` and `peer` variants, skip disabled elements, so recipes no longer
  need `:not([data-disabled])` guards. `_hover` only applies on devices that can hover, so touch screens don't keep a
  hover state after a tap, and `_active` skips elements whose popup is open (`[data-state=open]`).
- bd9ab61: Every palette step has an alpha twin, `colors.<palette>.<step>.alpha`, that renders exactly as the opaque
  step over the page background: steps up to `500` over the light page, darker steps over the dark page.
  `{colors.gray.100}` still resolves to the opaque color. The semantic `subtle`, `muted` and `emphasized` tokens gain an
  `alpha` twin built on them (`colorPalette.subtle.alpha`), which on other surfaces tints by the same amount instead of
  disappearing. `scripts/alpha-colors.mts` recomputes the twins from the hex palette.
- 585e7c2: Interactive items with no fill of their own hover or highlight with `colorPalette.muted.alpha` and press with
  `colorPalette.emphasized.alpha`, translucent fills that tint whatever surface they sit on. That covers ghost and
  outline buttons, line and folder tabs, menu, listbox, select, combobox and command items, tree and JSON tree nodes,
  sidebar and navigation-menu links, menubar triggers, number-input steppers, date-picker triggers and days,
  toggle-group items, action items, the editable preview, and the small icon triggers in select, combobox, command,
  file-upload, signature-pad and timer. Folder tabs gain a hover and press fill on unselected tabs. Analog's `neutral`
  and `accent` palettes gain `subtle.alpha`, `muted.alpha` and `emphasized.alpha` too.
- 4f09490: New `glaze` shadow token: a short drop, a faint ring and a lit top edge, for selected pills and pressable
  controls.
- 585e7c2: `bg` and `bgColor` take `currentBg`, the background of the nearest ancestor that set one, falling back to
  `bg`. Every `bg` now also sets `--bg-currentcolor`. The outline tabs and timeline indicators use it to match the
  surface they sit on.

  Tabs and segment group pull `data-icon-start` and `data-icon-end` icons toward the item's edge at every size, like
  button. The folder tabs variant draws the selected tab with `Tabs.Indicator`, so it slides between tabs. A new
  `triggerLabel` slot gives the trigger's text a `4ch` minimum width, so short labels still make a comfortable tab. Line
  tabs without a `Tabs.Indicator` underline the selected trigger in place. The subtle tabs indicator uses
  `colorPalette.muted.alpha`, so it tints whatever surface it sits on, and the enclosed track (tabs and segment group)
  fills with an opaque `colorPalette.muted`. Plain tabs mark the selected trigger with text color only; set
  `--segment-indicator-bg` and `--segment-indicator-shadow` to give the indicator a fill. Every variant sets its
  indicator look through `--segment-indicator-bg` and `--segment-indicator-shadow`, and the selected text color through
  `--segment-indicator-fg`, on the root, so all three override any variant.

### Patch Changes

- 90e4007: The subtle action item fills with `colorPalette.subtle`, matching the subtle button, and follows its color
  palette.

## 1.0.0

### Major Changes

- 759c274: The `dialog` and `drawer` recipes follow tl-ds: `size` now sets the density (`sm` or `md`: header padding and
  title size) and the new `contentSize` sets the width (`xs` to `4xl`, `cover` and `full` for dialogs, `xs` to `4xl` and
  `full` for drawers). Replace `size` with `contentSize` where you set a width. Dialogs get a bordered header and
  footer, a border on the content and the modal layer, and both recipes drop a duplicate slot.

### Minor Changes

- 69fa87c: Add a `status` variant to the `badge` recipe that puts a colored dot before the label. Badges are now pill
  shaped and a little wider. Icons marked with `data-icon-start` or `data-icon-end` are sized and offset like the
  button's.
- 04cab08: Add `ButtonStartIcon` and `ButtonEndIcon` with `iconStart` and `iconEnd` conditions, so icons at the start or
  end of a button get a negative margin for optical alignment. The analog button no longer overrides icon `strokeWidth`.
- b4d959a: Accordion takes tl-ds's look: muted item borders, a tighter trigger gap, a muted open background for the
  `subtle` and `enclosed` variants, and content text that follows `size`. The item indicator sits at the end of the
  trigger.
- 011119e: Add the `actionItem` slot recipe, after tl-ds: a settings-style row with start, label, end and control slots
  and `subtle` and `plain` variants.
- f9062a9: Add the `angle-slider` slot recipe, with outline and solid variants and three sizes.
- 7d840c6: Add the `beacon` recipe, a pulsing dot after tl-ds.
- de0bc0f: Add the `bottomNavBar` slot recipe, after tl-ds: a mobile tab bar whose current link is marked with
  `aria-current="page"`.
- 22581f0: Buttons: Button gets an `orientation` variant, where `vertical` puts the icon above a short label. New
  Toggle, Clipboard (with a `clipboard` slot recipe) and DownloadTrigger. Field's root, label and orientation styles are
  shared with Clipboard.

  `StartIcon` and `EndIcon`, exported from each framework's `icon` module, replace `ButtonStartIcon`, `ButtonEndIcon`,
  `BadgeStartIcon` and `BadgeEndIcon`. They take `asChild`, and a loading Button's spinner is marked the same way when
  it sits next to text.

- 4676f28: Choice controls in every framework: Checkmark, Radiomark, Checkbox (with `Group`), CheckboxCard and
  RadioGroup are new, and Switch comes to Vue, Svelte and Solid with `Indicator`, `ThumbIndicator` and `RootProvider`.
  Segment Group gets a `tinted` variant, which colours the selection with `colorPalette`, and an `icon` variant for
  icon-only segments.

  Segment Group drops its `variant` prop: `enclosed` is now its only look.

- cc5ddbb: Collapsible's `indicator` slot turns 180° when the content opens.
- 7ea6a77: The `combobox` recipe is restyled to match Select: the list, items, groups and empty state share its look,
  the trigger chevron turns while the list is open, and the input takes the `input` recipe's variants. It gains
  `itemContent` and `itemDescription` slots for two-line items, loses its duplicate `empty` slot, and now shows the
  invalid border in every variant.
- 9a94694: Add the `command` slot recipe for searchable command palettes, inline or in a dialog, with three sizes.
- 4c74f1e: The `datePicker` recipe styles preset triggers, leaves room in the input for the trigger and clear trigger,
  shows the invalid border in every variant, uses the disabled layer style, and drops its duplicate `view` slot.
- eb7239f: Add a `0` spacing and sizes token.
- 8515ffb: Floating Panel takes tl-ds's look: a muted border, a compact header and resize handles that match Zag's
  `data-placement`. Tour places `dialog` steps in the middle of the screen and `floating` steps at their `placement`,
  gets a muted border, and pushes the progress text to the start of the control row.
- 7460e13: Add the `frame` recipe: a bordered, rounded iframe that grows to the height of its content.
- 18000e0: Add the `image-cropper` slot recipe, with subtle and outline viewports and three handle sizes.
- a2cf021: Add the `json-tree-view` slot recipe, with plain, outline and subtle variants and three sizes.
- c8debe6: Layout components: Box, Flex, Stack, HStack, VStack, Grid, GridItem, SimpleGrid, Center, AbsoluteCenter,
  Circle, Square, Container, Bleed, Float, FloatGap, AspectRatio, Wrap, WrapItem, Spacer, Sticky and Separator, plus
  StackSeparator in React. Every one but Box takes `asChild` in React, Vue and Solid, and `as` in Svelte.

  panda-ds: `grid` has no default gap, `flex` and `grid` take `inline`, `bleed` takes each logical side, `stack`,
  `hstack` and `vstack` take `separator`, default gaps use the `2` token, and there are new `sticky` and `floatGap`
  patterns and a `container` recipe in place of Panda's `container` pattern.

- d4a241a: Menu gets `backdrop` and `closeTrigger` slots, a `modalMode` variant that shows it as a bottom sheet, a muted
  border and submenu trigger items styled like items. Checkbox and radio items keep their indicator space in every size.
- 7a0d7e8: Add the `menubar` slot recipe for the bar and its triggers, with outline, subtle and plain variants and three
  sizes.
- 80f88a3: Navigation Menu works without a viewport: each content opens as its own panel under its item. It also
  supports `orientation="vertical"`, with menus opening to the side, and styles `NavigationMenu.Link` inside content as
  a full-width row.
- 93bd878: Add the `pagination` slot recipe in tl-ds's style: page buttons and triggers built from the button recipe,
  with `size` (`xs` to `lg`), `variant` (`ghost`, `outline`, `subtle`, `surface`) and `attached`.
- 0560300: Popover gets a `backdrop` slot, a styled `indicator` and a `modalMode` variant that shows it as a bottom
  sheet. Tooltip gets `sm`, `md` and `lg` sizes. Popover and Hover Card get a muted border.
- 55b27a2: Restyle `progressCircle` after tl-ds with a `round` variant and a `2xl` size.
- 2a5f081: The `rating-group` recipe stacks the label above the stars, shows a pointer on the stars and a focus ring on
  the focused one, and dims the label and stars when disabled.
- ca6239b: Add the `ripple` recipe, a press ripple after tl-ds.
- 30f9924: The scroll area recipe has a `shadowOverflow` variant that fades the edges where content is scrolled out of
  view.
- eb0e5ee: NativeSelect and Listbox in every framework, and Select in Vue, Svelte and Solid now has every part React
  has: `Label`, `Control`, `ValueText`, `IndicatorGroup`, `Indicator`, `ClearTrigger`, `List`, `ItemGroup`, `Search`,
  `Empty` and the rest, with `alignItemWithTrigger` and `disableAnchorTracking` on the root.

  Select gets `ItemContent` and `ItemDescription` parts for two-line items. Listbox gets `sm` and `md` sizes.
  NativeSelect's indicator now takes its disabled and invalid look from the select next to it.

- 5916938: Add the `sidebar` slot recipe, after tl-ds: sections of nav links and menu buttons with `plain` and `subtle`
  variants, two sizes, a `compact` mode, and an indicator on the link marked `aria-current="page"`.
- 938877c: Add the `signature-pad` slot recipe, with outline and subtle variants and three sizes.
- 502a9bd: Slider: replace the `outline` and `solid` variants with `capsule` (thin track, wide pill thumb, soft keyboard
  focus ring; the new default) and `field` (label and value inside a tall track, horizontal or vertical, with a handle,
  ticks and mark labels shown on hover, focus or drag; in a range, each handle sits inside its own end of the fill).
  Thumbs and markers render before hydration, the vertical layout keeps markers on the track, and markers no longer
  paint over a focused thumb.
- b51b9a7: `spinner` recipe: add a `showTrack` variant that draws the trailing half of the ring in the palette's
  `subtle` color, and scale the ring's border width with `size`, after tl-ds.
- 5d533c8: Splitter takes tl-ds's look: a thin separator with a short handle that grows to full length and darkens while
  it's focused or dragged. The recipe drops its duplicated `resizeTriggerIndicator` slot and adds `root` and `panel`
  styles.
- a562385: Size the `status` indicator with spacing tokens per `size`, after tl-ds.
- 6448fa4: Add the `swap` slot recipe, with tl-ds's fade, scale, rotate, flip, slide and stack variants.
- c5c688e: PinInput, NumberInput, Editable and TagsInput in every framework, and PasswordInput and SearchInput come to
  Vue, Svelte and Solid. NumberStepperInput is new: Number Input's parts with the minus and plus buttons on either side
  of a centered value, a `TriggerGroup` and an `InlineLabel` for units, styled by the new `numberStepperInput` recipe.

  PinInput forwards `mask` to Ark instead of treating it as the CSS `mask` style prop, and its label now sits above the
  inputs. Vue, Svelte and Solid component entry points now export each component's hooks, like `usePasswordInput` and
  `useSearchInputContext`.

- c9b2d02: Text inputs in every framework: Input, Textarea, Field, Fieldset (with `Content`) and InputGroup with
  `InputElement` and `InputAddon`. Field gets an `OptionalText` part that shows "(optional)" when the field isn't
  required.

  Input, Textarea, NumberInput, PinInput, Combobox, DatePicker, DateInput and InputAddon get a `plain` variant without a
  border or background. The input recipe now pads itself for InputGroup start and end elements.

- ad0e056: Add the `timer` slot recipe, with plain, outline and subtle variants and three sizes.
- 667c7a9: Toast takes tl-ds's look: a panel with a muted border and an icon colored by the toast type, plus a `body`
  slot. Action Bar's content gets a muted border.
- e43eadd: Add the `toggle-group` slot recipe, with subtle, outline and ghost variants, four sizes and `fitted`.
- 9842bfd: Add the `tone` slot recipe, after tl-ds: a profit or loss figure with tabular numbers, colored `fg.success`
  or `fg.error` by its `tone` variant unless `plain` is set.
- 8b77abf: Tree view recipe: rename the slots to Ark UI 6's tree view anatomy (`node`, `nodeGroup`, `nodeGroupContent`,
  `nodeExpandTrigger`, `nodeIndicator`, `nodeText`, `indentGuide`, `cell`), replacing the Ark 5 `branch*` and `item*`
  slots. Hide indicators Ark marks `hidden`, style the rename input, and expand the recipe `description`.
- f3b87c3: Typography components: Text, Span, Em, Strong, Heading, Code, Link, LinkBox, LinkOverlay, Mark, Highlight,
  Blockquote, Quote, List, Prose and VisuallyHidden. panda-ds adds `em` and `strong` recipes, and Link sizes the icons
  inside it.
- 95e8729: Add the `virtualizer` slot recipe for list, grid and window virtualizers, with outline, subtle and plain
  variants, two orientations, three sizes and stripes.
- 3f025b6: Add the `iconPullStart`, `iconPullEnd` and `iconPullOffset` utilities. `iconPullStart` and `iconPullEnd` take
  a spacing token and pull an icon toward its edge by that amount plus `--icon-offset`; `iconPullOffset` sets
  `--icon-offset`, which `StartIcon` and `EndIcon` also set from their `offset`. Button, Badge, Timer and Kbd pull their
  icons with them, so a single icon can be pulled to its ink. Kbd now lays out `StartIcon` and `EndIcon` with a small
  gap.
- 62d4c23: Add the `imageOutline` layer style: a faint 1px inset outline for images and avatars, black in light mode and
  white in dark mode. Set `--image-outline-opacity` (0–1, default 0.1) to change its strength. The `avatar` recipe's
  `image` slot uses it by default, and so does the new `image` recipe.
- fdf62b6: The `navigation-menu` recipe's `link` slot is now a top-level link that sits beside the triggers and looks
  like one, as in Ark UI. Links inside the content are no longer styled by the recipe; style them where you render them.
- 8c0d2e0: Ship a `panda-ds` agent skill in `skills/panda-ds`, with recipe and token catalogs generated from the theme
  at build time.
- bf83af6: Add the `passwordInput` and `searchInput` slot recipes. They share their input sizes and variants with the
  `input` recipe, which `numberInput` now uses too. Their in-input buttons look like ghost icon buttons.
- b5876f4: Add the `px` spacing token (`1px`), so hairline offsets and insets use a token instead of a hardcoded value.
- 19f178e: Surfaces now step up from the page. Every color ramp gains a `25` step, halfway between white and `50`, and a
  `975` step, halfway between `950` and black. Light `bg` is `gray.25` (#fcfcfc) instead of white, so white `bg.panel`
  surfaces and the segment indicator read as raised. Dark `bg` is `gray.975` (#0d0d0f) instead of `black`. The new
  `bg.sunken` (`gray.100` light, `black` dark) is for sections recessed below the page; analog maps it to
  `elevation.sunken`.

  Dark `bg.panel` moves from `gray.950` to `gray.900`, so cards, menus and dialogs sit lighter than the page, and
  `gray.950` takes the same slight cool tint as the other dark steps (#111113). The Caliper canvas drops its border,
  sits on `bg.sunken` and takes a `3xl` radius. Enclosed segment tracks use a translucent tint instead of `bg.muted`, so
  they stay visible on sunken and muted surfaces.

### Patch Changes

- 8f02a6d: Avatar recipe: add a `ring` variant, size the fallback icon with the avatar, and scale the `rounded` radius
  with the size (from tl-ds). The avatar and group recipes now list `AvatarGroup` in `jsx`, so Panda extracts the
  variants passed to it.
- 82b1758: Badge recipe: use tl-ds's `l1` radius instead of a pill, and add a `2xs` size.
- 08df277: Icons inside a button no longer take pointer events, so the click always lands on the button. In Solid, a
  click on the icon of a drawer's close button used to be read as the start of a drag and didn't close the drawer.
- d3d4027: Card recipe: add an `interactive` variant with a pointer cursor and hover background, driven by `--card-bg`
  and `--card-bg-hover` variables as in tl-ds.
- d2489ee: Carousel recipe: drop the duplicate `progressText` slot, style the progress text, and turn the trigger icons
  for vertical carousels.
- 9dd78fd: The `colorPicker` recipe uses tokens for its edges, checkerboard and area height, shows a pointer on the
  triggers and swatches, sizes the swatch check, and tightens channel inputs inside the picker.
- 63926cf: The `colorSwatch` recipe's edge and checkerboard use tokens instead of raw values.
- 901ec1a: Data list recipe: add a `separator` variant that draws a line between items, as in tl-ds.
- cb2d5bb: The `dateInput` recipe shows the invalid border in every variant, uses the disabled layer style, and keeps
  the flushed variant to a bottom border.
- 7aeb3b4: The `fileUpload` recipe dims a disabled dropzone and gives the item delete button hover and focus styles.
- 85270f8: The skip nav link sits above other layers with the `skipNav` z-index while it shows.
- e12de6a: The slider root takes the disabled look when it's disabled, and its marker offsets use spacing tokens.
- 0d1c534: Stat recipe: add a `card` variant and an `xs` size, as in tl-ds.
- 8d6f193: Tabs sizes icons in its triggers to match the tab size, from `3` at `2xs` to `5` at `lg`, and keeps them from
  shrinking.
- 97a723e: Tag recipe: take tl-ds's look. Radius `l1` (`l2` at `xl`), medium font weight, a `plain` variant, flex start
  and end elements, and a `button` cursor on the close trigger.
- b2ff60b: The `icon` recipe sizes icons to `1em` by default, so an icon without a `size` follows the font size instead
  of the browser's default SVG size.
- 56f7c3c: Add `Kbd` and `KbdGroup`. `KbdGroup` passes its `size` and `variant` to every `Kbd` inside. The `kbd` recipe
  now centers its content and has a minimum width per size, so single keys stay square.
- df32946: Generate `styled-system` with Panda 2.6.0. Solid slot recipe styles now react to variant prop changes out of
  the box.
- 232b7de: Fix the `searchInput` recipe so the input makes room for the search icon. Its selector used `data-scope` and
  `data-part`, which the search input doesn't render. The search icon is also one step larger at every size.
- 883f542: Code sits on `bg.sunken`: the code preview's preview area, resizer and code panel, and the prose `preBg`
  token.

## 0.6.0

### Minor Changes

- 5555ebe: Style the `drawer` recipe from Zag.js 2's `data-swipe-direction`, so a drawer built on Zag or Ark directly
  gets the right edge, radius, animation and stacking offset without setting `placement`. `placement` still works and
  overrides the attribute, which keeps responsive placements working, but it no longer has a recipe default.

  The content now has an `::after` that fills the gap behind the drawer when it is dragged past its open position. Its
  size comes from `--drawer-bleed`, and `float` drawers hide it.

  Adds `swipeArea`, `indent` and `indentBackground` slots.

  Adds a `fade-out-from` keyframe that fades from `var(--fade-out-from, 1)` to `0`. The drawer backdrop uses it on
  close, starting from its swiped opacity instead of jumping back to fully opaque.

- c885fbe: Add a `navigationMenu` slot recipe for Ark UI's NavigationMenu. Triggers sit in a row with a highlight that
  slides between them, and their content opens in a shared viewport panel that resizes to fit it.
- 752aac2: Restyle the `select` recipe after the tl-ds select. The trigger uses input border colors that darken on hover
  and take the focus color while the list is open, set through `--input-border-*` variables. Items and group labels get
  spacing per size, `xs` and `lg` join `sm` and `md`, and a `fit` variant sizes the trigger to its value. New `search`
  and `empty` slots style a search field at the top of the list and the text shown when nothing matches. When the
  content holds a `list`, the list scrolls and the search stays above it. Adds an `inputElement` recipe for icons and
  text inside an input. Content marked with `data-align-item-with-trigger` fades in without sliding so an aligned list
  lines up, and the positioner stacks above the trigger it overlaps.
- 9e9cb46: Rebuild the `table` recipe and add a `grid-table` recipe, both modeled on the tl-ds tables. They share the
  variants `size` (`sm`, `md`, `lg`), `showRowBorder`, `showColumnBorder`, `interactive`, `stickyHeader` and
  `highlightedHeader`, and support sticky start and end columns through `data-sticky`. The `table` recipe drops its
  `variant` (`line`, `outline`) and `striped` variants.

  `--toc-indent` on the `toc` recipe is now a spacing token, `spacing.2.5`, and takes any length.

- 5d4efb2: Add a `toc` slot recipe for Ark UI's table of contents. The `line` variant puts a bar on a border at the
  start of the list, and the `track` variant styles a `track` slot, an SVG line that steps in for nested items, with a
  dot at the end of the active stretch. `size` takes `sm` or `md`, and `--toc-indent` sets how far each level is
  indented.

## 0.5.1

### Patch Changes

- 379834b: Fix the `button` recipe's `icon` variant losing to the `size` padding. Sizes now set `--button-padding-x` and
  `--button-min-width`, and only the `icon` variant applies the padding, so `icon` buttons are square again. You can
  remove any `compoundVariants` workaround for `icon: true`.

## 0.5.0

### Minor Changes

- ab6dae0: Add a boolean `icon` variant to the `button` recipe for square, icon-only buttons. `IconButton` now uses it
  instead of style props.

### Patch Changes

- 86eefaf: Fix the spacing between `line` variant items in `tabs` and `segmentGroup`. The `_notLast` margin was nested
  inside the property, which Panda emits as an invalid CSS property, so it never applied.

## 0.4.0

### Minor Changes

- 4a64aaf: The drawer recipe now animates swipes: a released drag springs back or settles with the speed of the gesture,
  and the backdrop fades as the drawer is swiped away. Drawers opened on top of another scale it back so it peeks out
  behind them. The `size` and `placement` variants accept responsive values, since the recipe no longer uses compound
  variants.

  **Breaking:** the drawer's `contained` variant is now called `float`. Replace `contained` with `float` on
  `Drawer.Root`.

## 0.3.2

### Patch Changes

- 350b86f: Export the generated style types from `@isbatak/panda-ds/types`.

## 0.3.1

### Patch Changes

- 405668d: Generate the switch recipe CSS when `Switch` parts are used in JSX

## 0.3.0

### Minor Changes

- 221777a: Add the `swipeableList` slot recipe.

## 0.2.0

### Minor Changes

- b9fcdf8: Remove the React components from `@isbatak/panda-ds/components/*`. The package now ships only the design
  system (theme, `panda lib` output and generated styled-system). The components moved to `@isbatak/react-ui`
  (`packages/ui/react`).

## 0.1.0

### Minor Changes

- 673d56a: Publish the Panda CSS design system as a `panda lib` package consumable via `designSystem`.

### Patch Changes

- Updated dependencies [d146825]
- Updated dependencies [918fff9]
  - @isbatak/ark-wheel-picker@0.1.0
  - @isbatak/panda-wheel-picker@0.1.0
