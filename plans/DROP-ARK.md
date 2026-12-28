# Drop Ark UI

Decision (2026-12-26): build every component on `@isbatak/ark-kit` and Zag machines and remove `@ark-ui/*`, so a Zag or
Solid release no longer waits for an Ark release. There is no headless library in between: `packages/ui/<framework>`
calls `createParts` itself. `createParts` is modeled on [ui-sdk](https://github.com/vercel-labs/ui), which does ship
headless parts per framework (`@ui-sdk/react/tabs`); we don't. Whoever wants unstyled parts copies the `createParts`
call from `packages/ui/react`, or has an LLM do it with the ark-kit skill. This replaces the wait in
[SOLID-2.md](SOLID-2.md); the Solid steps there still apply.

## Rules

- Every `@zag-js/*` package comes from the default catalog, at one version. Bump them together.
- Check each machine's `props` against its demos: Zag 2 dropped some (`defaultValue` on progress). Then look at it in
  Storybook, since types and jsdom miss styling changes such as the tabs indicator's transition.
- A Zag release may rename or drop props (steps `index` became `value` with `items`, virtualizer `estimatedSize` became
  `estimatedItemSize`), so read its release notes.
- Our part names stay (`Carousel.ItemGroup`, `PrevTrigger`) even where Zag renamed its own.
- Zag 2 leaves some state to the app, and types don't show it: the radio indicator, the pin placeholder, the editable
  value, its triggers and its `name`. Our wrapper puts back what a demo or a form needs. Test new controls in
  `packages/ui/react/tests/forms.test.tsx`, which submits each one.
- Zag no longer copies the content's `z-index` to the positioner, so the recipe's `positioner` slot sets it. The toast
  group lost its own too, so `Toaster` sets the `toast` layer.
- The React Compiler takes only `useX` calls for hooks and caches the result of any other function. That is why the
  kit's hook is `Parts.useMachine` and not `Parts.use`, which left toasts invisible. Only the website runs the compiler;
  tests and Storybook don't show it.
- `Menu.Content` wraps its items in `Menu.List`, because Zag finds and scrolls the items there. A toast measures its
  height from `Toast.Body`.
- Nested popups find their parent from the trigger's place in the DOM, so we never pass `parentId`.
- A hook in a kit file that `react/factory` imports breaks server components. Only the website shows it.
- Masonry, wheel-picker, search-input and code-preview had no machine. The adapters wrap the controller in one, in
  `src/machine.ts`.
- The website's React Compiler would compile the Solid, Vue and Svelte bundles of `apps/compositions` too, and break
  Solid's, so `scripts/build.mjs` marks them `"use no memo"`.
- `apps/compositions` leaves `@isbatak/ark-kit` out of the React bundle. A second copy has its own `LocaleProvider`, so
  examples would ignore the page's direction.
- Shared docs pages say "Built on Ark UI's X", and the prototypes' API picker says "Ark UI", until the other frameworks
  move.
- The Solid kit has no JSX, so it builds without a Solid compiler. Elements come from `dynamic(…, { static: true })`.
- In Solid, a ref runs before the machine starts and Zag drops events until then, so `usePresence` sends its node a
  microtask after the element settles. Without that, content open from the start skips its exit animation.
- `@zag-js/solid` logs `FLUSH_IN_EFFECT_CALLBACK` in development when a collapsible opens. It is harmless.
- Hooks return `{ api, service }`, so `useTabs().value` becomes `useTabs().api.value`, and `.api().value` in Solid.
- Solid 2 removes an attribute that is `false`, so the Solid kit writes `draggable`, `spellcheck` and `contenteditable`
  as words. In our own JSX, write `draggable="false"`.
- `@zag-js/solid` sets `checked` where Zag means `defaultChecked`, so Solid logs `UNCOMMITTED_INPUT_OVERWRITTEN` when a
  checkbox or switch is clicked in development. The state ends up right.
- `@zag-js/preact` needs Preact 11, which adds no `px` to numbers in `style`. Write the unit in Preact demos.
- Preact 11 types `role` as `never` on some elements while Zag's props say `any`, so `apps/storybook-preact` turns
  `exactOptionalPropertyTypes` off.
- The web kit works in the light DOM and never adds or removes elements. `dir`, `lang` and the shadow root are read from
  the page, so it needs no locale or environment trait.
- Zag's `spreadProps` cleanup only removes listeners, so the web kit puts back the attributes the author wrote itself.
- The Vue kit declares every prop at runtime, so `default-value` and a bare `disabled` work. Vue needs to know which
  props are booleans, so `src/vue/props.ts` lists Zag's. Add new ones there when Zag moves.
- `v-model:<prop>` works for props with a `default` counterpart. One without an `on<Prop>Change`, such as
  `highlightedValue`, is read from any callback whose details carry it.
- Vue's `provide` is a call, so its traits have no `provide` or `wrap` stage.
- `vue-tsc` ignores a prop a component doesn't have, so a demo with a prop Zag dropped fails silently. After each wave
  run it once with `vueCompilerOptions.strictTemplates` and read the errors in the demos of the ported components.
- Zag's Vue adapter turns `children` from a getter into `innerHTML`. Return text under another name and render it, as
  `previewText` in the editable does.
- Vue writes `value` to an input again on every render, so an uncontrolled demo input takes `defaultValue`.
- Zag's file upload counts `maxFiles` only with `multiple`.
- A Vue parent passes a new object for an inline prop on every render. A menu's api reads its submenus, so that looped.
  `useStableProps` in `src/vue/props.ts` compares plain objects by content and keeps listeners stable.

- A Svelte component is a function of its anchor and its props, so `createParts` wraps one generic `part.svelte` per
  part and hands it the raw props. A bound prop is one with a setter; `$props()` would hide which ones are.
- In Svelte, `api` is a getter on the scope: `tabs.api.value`, as in React. Ark's `useTabs()()` accessors go away.
- The Svelte tests compile inline templates with `svelte/compiler` and run them on `svelte/internal`. A Svelte upgrade
  can break that helper, `tests/svelte/compile.ts`, without breaking the kit.
- In Svelte, Zag passes styles as attachments, under symbol keys. Panda's prop splits only copy string keys, so a
  component spreads `{...attachments(props)}` next to the rest of a split. Every new split needs it.
- In a Svelte test, an array of several components makes TypeScript compare their types, which takes a minute. Put them
  in a `Record<string, unknown>`.
- The toc's `multiple` is off by default in Zag. The `markEveryVisible` trait turns it on in every framework, so the toc
  marks each heading in view, as our docs say.
- A Svelte wrapper binds every model prop, so the kit writes the new value back into it. In a checkbox group that would
  override the group, so `CheckboxRoot` passes no `checked` there.
- Spreading typed props into a generic Svelte component such as `Stack` can hang the type check. Cast it first, as
  `DivStack` does in `skeleton-text.svelte`.
- `tests/svelte/dialog.html` is the server's markup, which the hydration test starts from. Update it with `vitest -u`.

## React

- [x] Kit: factory, locale, environment, presence, field, item scope. Caliper.
- [x] `ark` factory imports in `packages/ui/react`.
- [x] Uncoupled 1: tabs, collapsible, toggle, toggle-group, avatar, progress, progress-circle.
- [x] Uncoupled 2: accordion (`eachCollapsible`), carousel, clipboard, marquee, pagination, qr-code, scroll-area,
      splitter, steps, swap, timer, toc, floating-panel, image-cropper, json-tree-view, tree-view, virtualizer,
      download-trigger, format, frame, highlight, focus-trap.
- [x] Forms: field, fieldset, input, textarea, native-select, checkbox (with its group), checkbox-card, radio-group,
      radio-card, segment-group, switch, slider, angle-slider, number-input, number-stepper-input, pin-input,
      password-input, rating-group, tags-input, editable, file-upload, signature-pad, date-input.
- [x] Overlays: dialog, drawer, popover, hover-card, tooltip, menu, menubar, navigation-menu, select, combobox, listbox,
      command, date-picker, color-picker, tour, toast, action-bar, portal, presence. `packages/ui/react` no longer
      depends on Ark.
- [x] `packages/ark/*` React adapters, the rest of studio and www, promos, the ark demos in `apps/compositions` and the
      installation page. `@isbatak/react-ui/hotkeys` replaces Ark's hooks. No React code imports Ark.
- [x] `packages/zag/*` to `next.9`, with every demo and Storybook. One catalog and no `@zag-js/dismissable` override.
      `createAnatomy` comes from `@zag-js/utils/anatomy`.

## Other frameworks

- [x] Kit for Solid 2: `@isbatak/ark-kit/solid`. `src/core` holds what it shares with React.
- [x] Panda `2.8.0`. The move to Solid 2 sets `jsxFramework: "solid-v2"` in `packages/ui/solid/panda.config.ts`;
      `"solid"` stays Solid 1.
- [x] `styled()` in the `solid-v2` output re-created a part's children on every machine update in 2.8.0. A
      `codegen:prepare` plugin in `packages/ui/solid` fixes it.
- [ ] Report that bug to Panda, then drop the plugin.
- [x] `packages/ui/solid`, the Solid adapters in `packages/ark/*`, the Solid demos and `apps/storybook-solid`. No Solid
      code imports Ark.
- [x] Kit for web components: `@isbatak/ark-kit/web`, on `@zag-js/vanilla`, with `presence`.
- [ ] Web components: portals, and the field, submenu and collapsible traits. No UI package uses the kit yet.
- [x] Kit for Vue: `@isbatak/ark-kit/vue`.
- [x] `packages/ui/vue` 1: `ark` factory imports, locale, tabs, collapsible, toggle, toggle-group, avatar, progress,
      progress-circle.
- [x] `packages/ui/vue` 2: the rest of the uncoupled components.
- [x] `packages/ui/vue` 3: forms.
- [x] `packages/ui/vue` 4: overlays and collections.
- [x] The Vue adapters in `packages/ark/*`. No Vue code imports Ark, and `@ark-ui/vue` is gone from the workspace.
- [x] Kit for Svelte: `@isbatak/ark-kit/svelte`.
- [x] `packages/ui/svelte` 1: `Ark` factory imports, locale, tabs, collapsible, toggle, toggle-group, avatar, progress,
      progress-circle.
- [x] `packages/ui/svelte` 2: the rest of the uncoupled components.
- [x] `packages/ui/svelte` 3: forms.
- [x] `packages/ui/svelte` 4: overlays and collections.
- [x] The Svelte adapters in `packages/ark/*`. No code imports Ark, and `@ark-ui/svelte` is gone from the workspace.
