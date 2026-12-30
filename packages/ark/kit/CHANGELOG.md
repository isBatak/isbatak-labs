# @isbatak/ark-kit

## 0.4.0

### Minor Changes

- e763e6e: **Breaking:** the React packages now need React 19.2 or later.

### Patch Changes

- e763e6e: React parts with presence keep working after React re-runs their effects, as Strict Mode and `<Activity>` do.
  Before, they disappeared without their exit animation, and one that closed inside a hidden `<Activity>` was still
  showing when it came back.
- e763e6e: Vue parts read `focusOnHover`, `focusableWhenDisabled`, `showEmpty` and `submitOnSelect` as booleans, so you
  can write them without a value in a template.

## 0.3.0

### Minor Changes

- 5d8fc62: A `Menu.Root` inside another one is its submenu again: add the new `submenu()` trait to `createParts` and
  nest `Root`, in React, Solid, Vue and Svelte.

  **Breaking:** `useSubmenu` and the `parts` prop of `Root` and `RootProvider` are gone. Patch parts with `PartProps`.

## 0.2.0

### Minor Changes

- 3116517: New entry `@isbatak/ark-kit/solid`: `createParts`, `definePrimitive`, the `ark` factory, `PartProps`,
  controllers and every trait for Solid 2 and `@zag-js/solid` `2.0.0-next.9`. The api is the same as React's with
  accessors, such as `checkbox.api().checked`. The React and Solid peer dependencies are now optional, so a project
  installs only its own.
- 3116517: New entry `@isbatak/ark-kit/svelte`: `createParts`, `definePrimitive`, the `Ark` factory, `PartProps`,
  controllers and every trait for Svelte 5 and `@zag-js/svelte` `2.0.0-next.9`. `Root` takes `bind:` for the machine's
  values, such as `bind:value` and `bind:open`, and every part takes `bind:ref`.
- 3116517: Parts compose like React components. `Parts.PartProps`, and the `parts` prop of `Root` and `RootProvider`,
  patch the parts below them with props, a ref, another getter, an unmount or a wrapper, up to the next `Root` of the
  same parts. `Parts.useMachine`, `Parts.RootProvider` and `Parts.useContext` start the machine above the parts or read
  it from below, which is how a submenu is built, with `useSubmenu` linking it to its parent menu. `createParts` takes a
  list of traits as its third argument for composition every `Root` needs: `defineTrait` writes one, with `useInput` and
  `useScope` hooks, a `provide` wrapper and a `part` patch. The user's props win over a trait's, and event handlers from
  both run. Built in are `locale`, `environment`, `field` (an Ark `Field` or `Fieldset`) and `presence` (`lazyMount`,
  `unmountOnExit` and animations). A primitive whose anatomy has no root, such as `@zag-js/menu`, is named from its
  anatomy's scope.
- 3116517: New entry `@isbatak/ark-kit/vue`: `createParts`, `definePrimitive`, the `ark` factory, `PartProps`,
  controllers and every trait for Vue 3.5 and `@zag-js/vue` `2.0.0-next.9`. `Root` takes `v-model` and named models such
  as `v-model:open`.
- 3116517: New entry `@isbatak/ark-kit/web`: `createParts` makes custom elements from the same primitives, on
  `@zag-js/vanilla` `2.0.0-next.9`. Props are properties, and attributes where you list them. Callbacks also dispatch
  events, such as `valuechange`, and the root element has the `api`. It comes with `defineTrait` and `presence`.
- 3116517: ark-kit no longer needs `@ark-ui/react`: it brings its own `ark` factory, `LocaleProvider`,
  `EnvironmentProvider` and presence, and targets Zag `2.0.0-next.9`. `@isbatak/ark-kit/react/factory` has the factory
  alone, for server components. A part with `scope` shares its props with the parts that name it in `from`, and every
  primitive gets a `Context`. That part also gets a `<Part>Context` and a `use<Part>Context` hook. New traits:
  `eachPresence`, `eachCollapsible`, `mount`, `fieldset`, `provideField` and `provideFieldset`. `presence` now animates
  each of its parts separately. `field` reads a field built with `provideField` instead of Ark's, and drops `describe`,
  because the machines set `aria-describedby` themselves.

  A part takes the props its source lists as `<part>Props` without naming them in `props`, so `trigger: "button"` is
  enough for `@zag-js/tabs`. A part's `fallback` gives the props to use outside the part in `from`, and `eachPresence`
  takes several parts that share one `present`. `useComposedRefs` makes one ref of several. `Parts.createController`
  makes a handle that reaches the api from outside `Root`. `hideMode="activity"` falls back to `hidden` where React has
  no `Activity`, so the kit works on React 19.0 and `preact/compat`.

## 0.1.0

### Minor Changes

- a7c3b02: New package. `definePrimitive` describes a widget's behaviour without framework code, as a Zag machine, a
  controller or a static `connect`, and `createParts(primitive, tags)` turns it, or any Zag machine module such as
  `@zag-js/checkbox`, into typed Ark UI style React parts: `Root` plus one component per anatomy part. A tag can be a
  component, so Panda's `withContext(ark.div, "frame")` adds the recipe and style props while Ark keeps `render`,
  `asChild` and part state.

  Ships an `ark-kit` agent skill in `skills/ark-kit`: wrapping a Zag machine, defining a primitive, styling with Panda
  and testing.
