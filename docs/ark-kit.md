# Building on ark-kit and Zag

Every component is built with `@isbatak/ark-kit` on Zag machines, without Ark UI. There is no headless library in
between: `packages/ui/<framework>` calls `createParts` itself, modeled on [ui-sdk](https://github.com/vercel-labs/ui).
Whoever wants unstyled parts copies the `createParts` call from `packages/ui/react`. The API is in
`packages/ark/kit/README.md`; this page holds what the code doesn't show.

## Upgrading Zag

- Every `@zag-js/*` package comes from the default catalog, at one version. Bump them together.
- A release may rename or drop props, so read its notes and check each machine's `props` against its demos.
- Look at the result in Storybook. Types and jsdom miss styling changes, such as the tabs indicator's transition.
- `vue-tsc` ignores a prop a component doesn't have, so a Vue demo with a dropped prop fails silently. Run it once with
  `vueCompilerOptions.strictTemplates` and read the errors in the demos.
- The Vue kit declares every prop at runtime and needs to know which are booleans. Add new ones to `src/vue/props.ts`.

## Components

- Our part names stay (`Carousel.ItemGroup`, `PrevTrigger`) even where Zag renamed its own.
- Zag 2 leaves some state to the app, and types don't show it: the radio indicator, the pin placeholder, the editable
  value, its triggers and its `name`. Our wrapper puts back what a demo or a form needs. Test new controls in
  `packages/ui/react/tests/forms.test.tsx`, which submits each one.
- Zag doesn't copy the content's `z-index` to the positioner, so the recipe's `positioner` slot sets it. `Toaster` sets
  the `toast` layer.
- `Menu.Content` wraps its items in `Menu.List`, because Zag finds and scrolls the items there. Select and Combobox
  options go in `List` for the same reason. A toast measures its height from `Toast.Body`.
- Nested popups find their parent from the trigger's place in the DOM, so we never pass `parentId`.
- Zag's file upload counts `maxFiles` only with `multiple`.
- The toc's `multiple` is off by default in Zag. The `markEveryVisible` trait turns it on in every framework, so the toc
  marks each heading in view.
- Masonry, wheel-picker, search-input and code-preview have no Zag machine of their own. Their adapters wrap the
  controller in one, in `src/machine.ts`.

## React

- The React Compiler takes only `useX` calls for hooks and caches the result of any other function. That is why the
  kit's hook is `Parts.useMachine` and not `Parts.use`, which left toasts invisible. Only the website runs the compiler;
  tests and Storybook don't show it.
- A hook in a kit file that `react/factory` imports breaks server components. Only the website shows it.
- The website's React Compiler would compile the Solid, Vue and Svelte bundles of `apps/compositions` too, and break
  Solid's, so `scripts/build.mjs` marks them `"use no memo"`.
- `apps/compositions` leaves `@isbatak/ark-kit` out of the React bundle. A second copy has its own `LocaleProvider`, so
  examples would ignore the page's direction.

## Solid

- The kit has no JSX, so it builds without a Solid compiler. Elements come from `dynamic(…, { static: true })`.
- `api` is an accessor: `useTabs().api().value`.
- The function in a `Context` runs once. Return JSX from it, since a plain string never updates.
- A ref runs before the machine starts and Zag drops events until then, so `usePresence` sends its node a microtask
  after the element settles. Without that, content open from the start skips its exit animation.
- Solid 2 removes an attribute that is `false`, so the kit writes `draggable`, `spellcheck` and `contenteditable` as
  words. In our own JSX, write `draggable="false"`.
- Two development logs are harmless: `FLUSH_IN_EFFECT_CALLBACK` when a collapsible opens, and
  `UNCOMMITTED_INPUT_OVERWRITTEN` when a checkbox or switch is clicked.
- A `codegen:prepare` plugin in `packages/ui/solid` works around
  [panda#4201](https://github.com/chakra-ui/panda/issues/4201).

## Vue

- `api` is a computed ref.
- `v-model:<prop>` works for props with a `default` counterpart. One without an `on<Prop>Change`, such as
  `highlightedValue`, is read from any callback whose details carry it.
- `provide` is a call, so traits have no `provide` or `wrap` stage.
- Zag's adapter turns `children` from a getter into `innerHTML`. Return text under another name and render it, as
  `previewText` in the editable does.
- Vue writes `value` to an input again on every render, so an uncontrolled demo input takes `defaultValue`.
- A parent passes a new object for an inline prop on every render. A menu's api reads its submenus, so that looped.
  `useStableProps` in `src/vue/props.ts` compares plain objects by content and keeps listeners stable.

## Svelte

- `api` is a getter on the scope: read `tabs.api.value` each time, since a destructured `api` stops updating.
- A component is a function of its anchor and its props, so `createParts` wraps one generic `part.svelte` per part and
  hands it the raw props. A bound prop is one with a setter; `$props()` would hide which ones are.
- Zag passes styles as attachments, under symbol keys. Panda's prop splits only copy string keys, so a component spreads
  `{...attachments(props)}` next to the rest of a split. Every new split needs it.
- A wrapper binds every model prop, so the kit writes the new value back into it. In a checkbox group that would
  override the group, so `CheckboxRoot` passes no `checked` there.
- Spreading typed props into a generic component such as `Stack` can hang the type check. Cast it first, as `DivStack`
  does in `skeleton-text.svelte`. In a test, put several components in a `Record<string, unknown>` and not an array.
- The tests compile inline templates with `svelte/compiler` and run them on `svelte/internal`. A Svelte upgrade can
  break that helper, `tests/svelte/compile.ts`, without breaking the kit.
- `tests/svelte/dialog.html` is the server's markup, which the hydration test starts from. Update it with `vitest -u`.

## Preact

- `@zag-js/preact` needs Preact 11, which adds no `px` to numbers in `style`. Write the unit in Preact demos.
- Preact 11 types `role` as `never` on some elements while Zag's props say `any`, so `apps/storybook-preact` turns
  `exactOptionalPropertyTypes` off.

## Web components

- The kit works in the light DOM and never adds or removes elements. `dir`, `lang` and the shadow root are read from the
  page, so it needs no locale or environment trait.
- Zag's `spreadProps` cleanup only removes listeners, so the kit puts back the attributes the author wrote.
