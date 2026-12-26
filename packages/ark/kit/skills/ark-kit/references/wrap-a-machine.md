# Wrap a Zag machine

A Zag module (`machine`, `connect`, `props`, `anatomy`) is a primitive already. Pass it with one entry per part:

```tsx
import { createParts } from "@isbatak/ark-kit/react"
import * as checkbox from "@zag-js/checkbox"

const parts = createParts(checkbox, {
  root: "label",
  control: "div",
  indicator: "div",
  label: "span",
  hiddenInput: "input",
})

export const CheckboxRoot = parts.Root
export const CheckboxControl = parts.Control
```

`Root` takes the machine's props (`defaultChecked`, `onCheckedChange`, …), generates an `id` unless you pass one, starts
the machine and shares the api with the parts inside it. Leave out `root` and `Root` renders only its children. Parts of
a machine render only inside `Root`.

## Start from a call that exists

No package ships unstyled parts. Before you write the tags and traits yourself, look for the component in
https://github.com/isBatak/isbatak-labs/tree/main/packages/ui/react/src/components. When its file calls `createParts`,
copy that call into the project with the imports it uses, and leave out `createSlotRecipeContext`, the recipe and every
`withProvider` and `withContext`. Export the parts as shown below and style them your own way.

- Keep the traits. They carry what the tags don't show, such as unmounting closed tab panels.
- Install the `@zag-js/*` module at the same version as the project's `@zag-js/react`.
- The file still imports `@ark-ui/react`? Then it has no call to copy yet: write one from the rest of this page.

## Choose each part's element

Use the element the part's role needs: `label` for a root that labels its input, `button` for a trigger, `input` for a
hidden input, `figure` and `figcaption` for a figure. Check what the getter returns (`normalize.button`,
`normalize.input`, …); the tag matches it.

## Parts that take props

A getter with an argument, like `getItemProps({ value })` or `getFrameProps({ magnify })`, needs its props split off.
`createParts` finds them by itself when the module exports the part's list, `<part>Props`: `itemProps` for `item`,
`triggerProps` for `trigger`. So `item: "div"` is enough. Check the module's `index.d.ts`, because many parts have no
list of their own; those need the full form:

```tsx
outline: { tag: "div", props: caliper.boxProps },
```

- `props` lists the keys passed to the getter. Use a list from the module (`caliper.boxProps`, …) when one fits, so
  every key the getter reads is split off. Every other prop goes on the element.
- `resolve(own, api)` changes those props before the getter runs. Defaults that belong to the component go in the
  machine's `connect` instead.
- `children(api, props)` renders elements before the user's children, for markup the part always needs, like an inner
  `svg`.

## Parts inside an item

When a getter needs the props of the item around it, share them instead of repeating `value` on every part:

```tsx
item: { tag: "div", scope: true },
itemTrigger: { tag: "button", from: "item" },
```

A part with `from` throws outside that part, unless `fallback` gives the props to use there.

`scope` also adds `ItemContext`, which renders from `getItemState`, and the `useItemContext` hook for the same state.

## A machine whose parts also render alone

When a part should work outside `Root`, like a mark drawn without a figure, make `connect` accept a missing service and
fall back to defaults, then mark the primitive `standalone`:

```ts
const primitive = definePrimitive({
  anatomy: caliper.anatomy,
  machine: caliper.machine,
  connect: caliper.connect,
  props: caliper.props,
  standalone: true,
})
```

## Export the parts

Export each part as `<Name><Part>` with its props type, and a namespace for dotted use:

```ts
export const CaliperFrame = parts.Frame
export type CaliperFrameProps = ComponentProps<typeof CaliperFrame>
```
