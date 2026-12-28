# @isbatak/ark-kit

Build your own headless React, Solid, Vue, Svelte or web components from a primitive, with Zag machines and no component
library underneath. `definePrimitive` holds the behaviour and `createParts` turns it, or a Zag machine module, into
parts: `Root` plus one component per anatomy part. Each part renders `ark.<tag>`, merges `api.get<Part>Props()` into its
props, passes `api.get<Part>State()` to `render`, and takes `asChild`. Part names, props and state are typed from the
primitive.

The examples use React. [Solid](#solid), [Vue](#vue) and [Svelte](#svelte) have the same api with their own reactivity,
and [web components](#web-components) take the same primitives.

## Installation

```sh
pnpm add @isbatak/ark-kit @zag-js/react@next
```

## A Zag machine

Pass the machine's module. `Root` takes the machine's props, starts it and shares the connected api. The parts are named
after the anatomy, such as `CheckboxControl`.

```tsx
import { createParts } from "@isbatak/ark-kit/react"
import * as checkbox from "@zag-js/checkbox"

const Checkbox = createParts(checkbox, {
  root: "label",
  control: "div",
  indicator: "div",
  label: "span",
  hiddenInput: "input",
})

export function Terms() {
  return (
    <Checkbox.Root defaultChecked onCheckedChange={(details) => console.log(details.checked)}>
      <Checkbox.Control />
      <Checkbox.Label>I agree to the terms</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  )
}
```

Leave out `root` and `Root` renders only its children.

## Primitives

A primitive holds no framework code, so the same one renders in every framework that `createParts` supports.
`definePrimitive` checks its shape and gives it a name. Each kind is a plain object:

- **Machine**: `machine`, `connect(service, normalize)` and the machine's `props`. A Zag module such as
  `@zag-js/checkbox` is one already. With `standalone: true`, `connect` also runs without a service, so the parts render
  outside `Root` and fall back to the machine's defaults.
- **Controller**: `create()` returns `connect(props, normalize)`, and `mount(getProps)` and `sync(props)` when it needs
  the DOM. `Root` creates one per instance, mounts it after the first render and syncs it after every render.
- **Static**: `connect(normalize)`, for an api with no state. Its parts render anywhere.

`name`, or the anatomy's scope, names the components, such as `caliper` for `CaliperFrame`. `props` are the keys `Root`
keeps for the primitive. Every other prop goes on the root element. `Root` gives a machine or controller a generated
`id` unless you pass one.

```tsx
import { createParts, definePrimitive } from "@isbatak/ark-kit/react"
import * as caliper from "@isbatak/zag-caliper"

const primitive = definePrimitive({
  anatomy: caliper.anatomy,
  machine: caliper.machine,
  connect: caliper.connect,
  props: caliper.props,
  standalone: true,
})

const Caliper = createParts(primitive, {
  root: "figure",
  overlayTrigger: "button",
  frame: { tag: "div", props: caliper.frameProps },
  dimension: { tag: "div", props: caliper.dimensionProps },
})
```

### Part props

A part takes the props its source lists under its name: `@zag-js/tabs` exports `triggerProps`, so `trigger: "button"` is
enough for `<Tabs.Trigger value="terms">`. Everything else goes on the element. A primitive from `definePrimitive` can
carry the same lists, such as `cellProps` for `cell`.

Name them with `props` when there is no such list, as for the frame above, or with `from` when they belong to the item
around the part. Without any of the three, the part's getter gets no props.

## Composition

Everything that composes into the parts is React: hooks start the machine, components share it and patch the parts.
Traits are shorthand for the same pieces.

### Patch parts in JSX

`PartProps` patches the parts below it, up to the next `Root` of the same parts: it adds props and a ref, swaps a
getter, unmounts a part or wraps it. `Root` and `RootProvider` take the same patches as `parts`, which reaches `root`
too:

```tsx
<Menu.Root parts={{ root: { props: { "data-theme": "dark" } } }}>
  <Menu.PartProps parts={{ item: (own) => ({ props: { "data-danger": own.value === "delete" ? "" : undefined } }) }}>
    …
  </Menu.PartProps>
</Menu.Root>
```

A patch is an object, or a function of the part's own props. They apply in order: traits, then `parts` on the root, then
each `PartProps` from the outside in, then the user's props on the part. In development, two patches that replace the
same getter warn.

### Start the machine above the parts

`useMachine(props)` starts the machine with the traits' input and returns `{ api, service }`, `RootProvider` renders
`Root` from that value, and `useContext()` reads the nearest `Root`'s scope:

```tsx
function Terms() {
  const checkbox = Checkbox.useMachine({ defaultChecked: true })
  return (
    <Checkbox.RootProvider value={checkbox}>
      <Checkbox.Control />
      <Checkbox.Label>{checkbox.api.checked ? "Agreed" : "I agree"}</Checkbox.Label>
    </Checkbox.RootProvider>
  )
}
```

Together they build components of your own, such as a submenu. `useSubmenu(parent, child)` links two `@zag-js/menu`
services and returns the patch that renders the trigger item from the parent menu:

```tsx
import { useSubmenu } from "@isbatak/ark-kit/react"

function MenuSub({ children, ...props }: Omit<ComponentProps<typeof Menu.Root>, "parts">) {
  const parent = Menu.useContext()
  const menu = Menu.useMachine(props)
  return (
    <Menu.RootProvider value={menu} parts={useSubmenu(parent, menu)}>
      {children}
    </Menu.RootProvider>
  )
}

export function FileMenu() {
  return (
    <Menu.Root lazyMount unmountOnExit>
      <Menu.Trigger>File</Menu.Trigger>
      <Menu.Positioner>
        <Menu.Content>
          <Menu.Item value="new">New</Menu.Item>
          <MenuSub>
            <Menu.TriggerItem>Share</Menu.TriggerItem>
            <Menu.Positioner>
              <Menu.Content>
                <Menu.Item value="email">Email</Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </MenuSub>
        </Menu.Content>
      </Menu.Positioner>
    </Menu.Root>
  )
}
```

### Reach the api from outside

`createController` makes a handle for code that is not around or inside `Root`, such as a shortcut or a store. Its `api`
is `undefined` until the `Root` it is passed to mounts, and again once that unmounts:

```tsx
const controller = Tabs.createController()

<Tabs.Root controller={controller} defaultValue="inbox">…</Tabs.Root>
<Button onClick={() => controller.api?.setValue("sent")}>Show sent mail</Button>
```

The api is the one of the last render, so read a new value after React renders it. To render from it, pick a value:

```tsx
const read = () => controller.api?.value ?? null
const value = useSyncExternalStore(controller.subscribe, read, read)
```

A controller drives one `Root`. In development, a second one warns. Use `useMachine` and `RootProvider` when the
component above needs the api in its first render, or on the server.

### Items

A part with `scope` shares its own props with the parts inside it that name it in `from`, so an item's trigger needs no
`value` of its own. It also gets a `<Part>Context` that renders from its state, next to the `Context` every primitive
has for its api, and a `use<Part>Context` hook that returns the same state:

```tsx
const Accordion = createParts(accordion, {
  root: "div",
  item: { tag: "div", scope: true },
  itemTrigger: { tag: "button", from: "item" },
})

<Accordion.Item value="terms">
  <Accordion.ItemTrigger>
    <Accordion.ItemContext>{(item) => (item.expanded ? "Hide" : "Show")}</Accordion.ItemContext>
  </Accordion.ItemTrigger>
</Accordion.Item>
```

Outside the part it names in `from`, such a part throws. Give it `fallback` with the props to use there instead, such as
a calendar table's default `view`.

### Traits

The third argument of `createParts` adds the same composition to every `Root`, so a component that always needs it
doesn't repeat it. ark-kit ships these:

- `locale` and `environment`: `dir` and `locale` from `LocaleProvider` and `getRootNode` from `EnvironmentProvider`.
- `field(options)`: connects a form control to the field around it, or takes `disabled` from the fieldset without one.
  `ids` maps the field's ids to the machine's. Build the field itself from `@zag-js/field` with `provideField`, and the
  fieldset from `@zag-js/fieldset` with `provideFieldset`.
- `presence(options)`: mounts, animates and unmounts `parts`, each for its own animation, and the `gate` parts with the
  first one. `controls` parts drop `aria-controls` while it is not mounted. `Root` takes `lazyMount`, `unmountOnExit`
  and the other presence props.
- `eachPresence(options)`: the same for a part that repeats, such as the content of each tab.
- `mount(options)`: `lazyMount` and `unmountOnExit` for a machine that animates its own part, such as a collapsible.
- `eachCollapsible(options)`: animates the height of a part that repeats, such as an accordion's items, with a
  `@zag-js/collapsible` for each one. `Root` takes `lazyMount`, `unmountOnExit` and `hideMode`.

```tsx
import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/react"
import * as checkbox from "@zag-js/checkbox"
import * as menu from "@zag-js/menu"

const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" }, [
  locale,
  environment,
  field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) }),
])

const Menu = createParts(
  menu,
  {
    trigger: "button",
    positioner: "div",
    content: "div",
    item: "div",
    triggerItem: "div",
  },
  [locale, environment, presence({ parts: "content", gate: ["positioner"] })],
)
```

`defineTrait` writes one. Every stage is optional and the traits run in the order they're listed:

```tsx
import { defineTrait } from "@isbatak/ark-kit/react"

const group = defineTrait<{ name?: string }, GroupApi | undefined>({
  name: "group",
  props: ["name"], // Root props the trait takes: they reach neither the machine nor the element
  useInput: () => useGroupContext()?.getItemProps(), // machine props, before it starts; the user's props win, handlers from both run
  useScope: ({ api, service, parent, props }) => useGroupContext(), // state for the parts, once the api exists
  provide: (children, { state }) => <GroupProvider value={state}>{children}</GroupProvider>,
  part: (part, { api, state, props }) => (part === "label" ? { props: { "data-group": state?.name } } : undefined),
})
```

`useInput` and `useScope` are hooks, named so the hooks lint rule and the React Compiler check them. `parent` is the
scope of the nearest `Root` of the same parts around this one. In development, two traits that take the same `Root` prop
warn.

## Part options

A bare tag is shorthand for `{ tag }`. The full form takes:

- `tag`: a tag name or a component.
- `props`: the keys passed to `get<Part>Props`. Every other prop goes on the element.
- `resolve(own, api)`: changes those props before the getter runs.
- `children(api, props)`: elements rendered before the user's children, such as an inner `svg`.

## Styling

`tag` takes a component as well as a tag name. Pass a Panda slot recipe part built on an `ark` element, and each part
gets the recipe's styles, its variants and style props, while `ark` keeps `render`, `asChild` and the part's state:

```tsx
import { ark, createParts } from "@isbatak/ark-kit/react"
import * as checkbox from "@zag-js/checkbox"
import { createSlotRecipeContext } from "styled-system/jsx"
import { checkbox as recipe } from "styled-system/recipes"

const { withProvider, withContext } = createSlotRecipeContext(recipe)

const Checkbox = createParts(checkbox, {
  root: withProvider(ark.label, "root"),
  control: withContext(ark.div, "control"),
  indicator: withContext(ark.div, "indicator"),
  label: withContext(ark.span, "label"),
  hiddenInput: "input",
})

export function Terms() {
  return (
    <Checkbox.Root size="lg" defaultChecked gap="3">
      <Checkbox.Control>
        <Checkbox.Indicator render={<svg viewBox="0 0 24 24" />} />
      </Checkbox.Control>
      <Checkbox.Label textStyle="sm">I agree to the terms</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  )
}
```

Wrap `ark.<tag>`, not the bare tag: Panda's `styled` has no `render` or `asChild`, so `withContext("div", …)` would drop
them and put the part's state on the DOM element.

Panda reads any prop named like a CSS property as a style prop. When a part prop shares a CSS name, list it in
`forwardProps`, as Caliper does for `overlay` and `order`:

```tsx
withContext(ark.div, "dimension", { forwardProps: ["order"] })
```

Parts that are already built take the same wrappers from the outside: `withContext(Caliper.Frame, "frame")` or
`styled(Caliper.Frame)`.

## Solid

`@isbatak/ark-kit/solid` is the same kit for Solid 2: the same `createParts` call, tags, traits and `PartProps`.

```sh
pnpm add @isbatak/ark-kit @zag-js/solid@next solid-js @solidjs/web
```

```tsx
import { createParts } from "@isbatak/ark-kit/solid"
import * as checkbox from "@zag-js/checkbox"

const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" })

export function Terms() {
  const checkbox = Checkbox.useMachine({ defaultChecked: true })
  return (
    <Checkbox.RootProvider value={checkbox}>
      <Checkbox.Control />
      <Checkbox.Label>{checkbox.api().checked ? "Agreed" : "I agree"}</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.RootProvider>
  )
}
```

What differs from React:

- **`api` is an accessor**: `useMachine()` returns `{ api, service }`, read as `api().checked`. `Context`,
  `<Part>Context` and `use<Part>Context` pass accessors too. `useMachine` takes the props or an accessor of them. When
  the machine lists its `props`, `useMachine` picks those, so a component can hand it all of its own.
- **`asChild` and `render` are functions** that spread the part's props:
  `render={(props, state) => <a {...props({ class: "link" })} data-open={state().open} />}`. Pass your own props to
  `props()` to merge them. A `ref` or `class` next to the spread replaces the part's.
- **A controller is reactive**: read `controller.api()?.value` in JSX. It has no `subscribe`.
- **A part's `children` option gets accessors** and runs once.
- **Traits run once per component.** `useInput` returns an accessor, `provide` and `wrap` get `children` as a function
  to call inside the wrapper, and `part` gets its `props` as an accessor. Keep a patch reactive with getters:

  ```tsx
  const tone = defineTrait<{ tone?: "warm" | "cool" }, () => string>({
    name: "tone",
    props: ["tone"],
    useScope:
      ({ props }) =>
      () =>
        props.tone ?? "cool",
    provide: (children, { state }) => <ToneContext value={state}>{children()}</ToneContext>,
    part: (part, { state }) => ({
      get props() {
        return { "data-tone": state?.() }
      },
    }),
  })
  ```

- **There is no `hideMode`**, which needs React's `Activity`.

The package has no compiled JSX, so it needs no Solid plugin of its own, and it renders on the server.

## Vue

`@isbatak/ark-kit/vue` is the same kit for Vue 3.5: the same `createParts` call, tags, traits and `PartProps`.

```sh
pnpm add @isbatak/ark-kit @zag-js/vue@next
```

```ts
import { createParts } from "@isbatak/ark-kit/vue"
import * as checkbox from "@zag-js/checkbox"

export const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" })
```

```vue
<script setup lang="ts">
import { ref } from "vue"
import { Checkbox } from "./checkbox"

const agreed = ref(false)
</script>

<template>
  <Checkbox.Root v-model="agreed" @checked-change="(details) => console.log(details.checked)">
    <Checkbox.Control />
    <Checkbox.Label>I agree to the terms</Checkbox.Label>
    <Checkbox.HiddenInput />
  </Checkbox.Root>
</template>
```

What differs from React:

- **`v-model`** binds `checked`, `pressed` or `value`, whichever the machine has first. Every prop with a `default`
  counterpart works by name, such as `v-model:open`. To bind another one with a plain `v-model`, name it:
  `root: { tag: "div", model: "open" }`.
- **`api` is a computed ref**: `useMachine()` returns `{ api, service }`, read as `api.value.checked`. `useMachine`
  takes the props, a ref or a getter. `use<Part>Context` and a controller's `api` and `service` are refs too.
- **`render` is a slot, and `as-child` takes the child from the default slot**:
  `<template #render="{ props, state }"><a v-bind="props" :data-open="state.open" /></template>`.
- **`Context` and `<Part>Context` pass their value to the slot**: `<Checkbox.Context v-slot="api">`.
- **A bare attribute is `true`** for Zag's boolean props, such as `<Tabs.Trigger disabled>`. List those of your own
  primitive or trait in `booleans`: `root: { tag: "span", booleans: ["compact"] }`.
- **A trait has `useInput`, `useScope` and `part`**, which run once in `setup`. Call Vue's `provide` in `useScope` or
  `part` where React's traits have `provide` and `wrap`. Return a getter from `part` to keep the patch reactive:

  ```ts
  const tone = defineTrait<{ tone?: "warm" | "cool" }, () => string>({
    name: "tone",
    props: ["tone"],
    useScope: ({ props }) => {
      const read = () => props.tone ?? "cool"
      provide(ToneKey, read)
      return read
    },
    part:
      (part, { state }) =>
      () => ({ props: { "data-tone": state?.() } }),
  })
  ```

- **There is no `hideMode`**, which needs React's `Activity`.

## Svelte

`@isbatak/ark-kit/svelte` is the same kit for Svelte 5: the same `createParts` call, tags, traits and `PartProps`.

```sh
pnpm add @isbatak/ark-kit @zag-js/svelte@next
```

```ts
import { createParts } from "@isbatak/ark-kit/svelte"
import * as checkbox from "@zag-js/checkbox"

export const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" })
```

```svelte
<script lang="ts">
  import { Checkbox } from "./checkbox"

  let checked = $state<boolean | "indeterminate">(false)
</script>

<Checkbox.Root bind:checked onCheckedChange={(details) => console.log(details.checked)}>
  <Checkbox.Control />
  <Checkbox.Label>I agree to the terms</Checkbox.Label>
  <Checkbox.HiddenInput />
</Checkbox.Root>
```

What differs from React:

- **`bind:`** works for every prop with a `default` counterpart, such as `bind:value` and `bind:open`. Every part with
  an element takes `bind:ref`.
- **`useMachine` needs an `id`**, since only a component can make one: `const id = $props.id()`, then
  `Checkbox.useMachine({ id })`. Pass a function when the props change. `Root` makes its own id.
- **Read `api` where you use it**: `checkbox.api.checked` follows the machine, but a destructured `api` doesn't. The
  same goes for a controller's `api` and for the `ctx` of a trait. `use<Part>Context` returns an object with `current`.
- **`asChild` and `render` are snippets** that spread the part's props. Pass your own to `props()` to merge them:

  ```svelte
  <Tabs.Trigger value="docs">
    {#snippet render(props, state)}<a {...props({ class: "link" })} data-open={state.selected}>Docs</a>{/snippet}
  </Tabs.Trigger>
  ```

- **`Context` and `<Part>Context` pass their value to the `children` snippet**:
  `<Checkbox.Context>{#snippet children(api)}{api.checked}{/snippet}</Checkbox.Context>`.
- **The factory is one component**: `<Ark as="button">` in place of `ark.button`.
- **A part's `children` option is `text`**, since Svelte can only make elements in a template.
- **A trait has `useInput`, `useScope` and `part`**, which run once while the component initialises. Call Svelte's
  `setContext` in `useScope` or `part` where React's traits have `provide` and `wrap`. Return a getter from `part` to
  keep the patch reactive:

  ```ts
  const tone = defineTrait<{ tone?: "warm" | "cool" }, () => string>({
    name: "tone",
    props: ["tone"],
    useScope: ({ props }) => setContext(ToneKey, () => props.tone ?? "cool"),
    part:
      (part, { state }) =>
      () => ({ props: { "data-tone": state?.() } }),
  })
  ```

- **There is no `hideMode`**, which needs React's `Activity`.

The package ships `.svelte` files, so your bundler needs the Svelte plugin. It renders on the server.

## Web components

`@isbatak/ark-kit/web` makes custom elements from the same primitives, for a page with no framework.

```sh
pnpm add @isbatak/ark-kit @zag-js/vanilla@next
```

```ts
import { createParts, type ElementsOf } from "@isbatak/ark-kit/web"
import * as tabs from "@zag-js/tabs"

export const Tabs = createParts(tabs, {
  root: { tag: "ui-tabs", attributes: { defaultValue: String, loopFocus: Boolean } },
  list: "ui-tabs-list",
  trigger: { tag: "ui-tabs-trigger", child: "button", attributes: { value: String, disabled: Boolean } },
  content: { tag: "ui-tabs-content", attributes: { value: String } },
})

Tabs.define()

declare global {
  interface HTMLElementTagNameMap extends ElementsOf<typeof Tabs> {}
}
```

```html
<ui-tabs default-value="inbox">
  <ui-tabs-list aria-label="Mail">
    <ui-tabs-trigger value="inbox"><button>Inbox</button></ui-tabs-trigger>
    <ui-tabs-trigger value="sent"><button>Sent</button></ui-tabs-trigger>
  </ui-tabs-list>
  <ui-tabs-content value="inbox">…</ui-tabs-content>
  <ui-tabs-content value="sent">…</ui-tabs-content>
</ui-tabs>
```

```ts
const root = document.querySelector("ui-tabs")!
root.addEventListener("valuechange", (event) => console.log(event.detail.value))
root.api?.setValue("sent")
```

- **`tag` is the custom element's name**, with a dash. `child` names a native element inside that the part binds, so a
  trigger stays a real `<button>` and a hidden input submits with its form. Everything is in the light DOM, so your CSS
  reaches it.
- **Every prop is a property. Those in `attributes` are attributes too**, with a type: `String`, `Boolean`, `Number` or
  a function that parses the text. `defaultValue` is read from `default-value`. The one you set last wins.
- **A callback is an event as well**: `onValueChange` also dispatches `valuechange`, with the details in `event.detail`.
  It doesn't bubble.
- **`value` is controlled**, as in the other frameworks: the state changes only when you set it again. Use
  `default-value` to let the element keep its own.
- **The root element is the controller**: it has `api`, `service` and `subscribe(listener)`. The parts render in a
  microtask, so read the DOM after one. `api` is `undefined` while the root is outside the document.
- **`dir`, `locale` and the shadow root come from the page**: the nearest `dir` and `lang`, read when the parts render.
- **`define()` registers the elements.** It skips a tag that is taken, and does nothing on the server.
- **`from` takes the props of the part around it**, with no `scope` needed.
- **`presence({ parts, present })` sets `hidden`** once the exit animation ends. The element stays in the page. Hide
  `[hidden]` yourself when your CSS sets `display`.
- **A trait has `setup(root)`**, which runs once per root and returns `input`, `update`, `part`, `release` and `stop`,
  all optional. `attributes` types its props the same way.

There are no portals, and no `field`, submenu, or collapsible traits yet.

## Agent skill

The package ships an `ark-kit` skill for coding agents: wrapping a Zag machine, defining a primitive, styling with Panda
and testing. It's in `node_modules/@isbatak/ark-kit/skills/ark-kit`, or install it with:

```sh
npx skills@latest add isBatak/isbatak-labs --skill ark-kit
```

## License

MIT
