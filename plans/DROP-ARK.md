# Drop Ark UI

Decision (2026-12-26): build every component on `@isbatak/ark-kit` and Zag machines and remove `@ark-ui/*`, so a Zag or
Solid release no longer waits for an Ark release. There is no headless library in between: `packages/ui/<framework>`
calls `createParts` itself. `createParts` is modeled on [ui-sdk](https://github.com/vercel-labs/ui), which does ship
headless parts per framework (`@ui-sdk/react/tabs`); we don't. Whoever wants unstyled parts copies the `createParts`
call from `packages/ui/react`, or has an LLM do it with the ark-kit skill. This replaces the wait in
[SOLID-2.md](SOLID-2.md); the Solid steps there still apply.

## Rules

- `catalog:zag-next` is Zag `2.0.0-next.7`. The default catalog stays on `next.3` until the last Ark import is gone,
  then the two merge and the `@zag-js/dismissable` override goes.
- **Overlays move in one wave.** `next.7` keeps its layer stack in `@zag-js/dom-query`, Ark's build in
  `@zag-js/dismissable`. With both on a page, a popover inside a dialog counts as outside it.
- **Field and every form control move in one wave.** They share a React context.
- Check each machine's `props` against its demos: `next.7` drops some (`defaultValue` on progress). Then look at it in
  Storybook, since types and jsdom miss styling changes such as the tabs indicator's transition.
- A machine may rename props between `next.3` and `next.7` (steps `index` is now `value` with `items`, virtualizer
  `estimatedSize` is `estimatedItemSize`). Every UI package takes the new names. In a wave that has not moved yet,
  shared docs pages name both; drop the old names there when it does.
- Our part names stay (`Carousel.ItemGroup`, `PrevTrigger`) even where Zag renamed its own.
- `next.7` drops state it now leaves to the app, and types don't show it: the radio indicator, the pin placeholder, the
  editable value, its triggers and its `name`. Our wrapper puts back what a demo or a form needs. Test new controls in
  `packages/ui/react/tests/forms.test.tsx`, which submits each one.
- `next.7` no longer copies the content's `z-index` to the positioner, so the recipe's `positioner` slot sets it. The
  toast group lost its own too, so `Toaster` sets the `toast` layer.
- The React Compiler takes only `useX` calls for hooks and caches the result of any other function. That is why the
  kit's hook is `Parts.useMachine` and not `Parts.use`, which left toasts invisible. Only the website runs the compiler;
  tests and Storybook don't show it.
- `Menu.Content` wraps its items in `Menu.List`, because `next.7` finds and scrolls the items there. A toast measures
  its height from `Toast.Body`.
- Nested popups find their parent from the trigger's place in the DOM, so we never pass `parentId`.
- Vite keeps one prebundled copy per package name, so `apps/storybook-react` and `apps/storybook-solid` leave
  `@zag-js/*` out of prebundling. Remove that when the two catalogs merge. A wrong Zag version there looks like a
  component bug.
- A hook in a kit file that `react/factory` imports breaks server components. Only the website shows it.
- Masonry, wheel-picker, search-input and code-preview had no machine. The React and Solid adapters wrap the controller
  in one, in `src/machine.ts`. Vue and Svelte still use the controller.
- `packages/ark/text-flip` casts its `next.3` machine to `next.7`'s type. Drop the cast when the catalogs merge.
- The website's React Compiler would compile the Solid, Vue and Svelte bundles of `apps/compositions` too, and break
  Solid's, so `scripts/build.mjs` marks them `"use no memo"`.
- `apps/compositions` leaves `@isbatak/ark-kit` out of the React bundle. A second copy has its own `LocaleProvider`, so
  examples would ignore the page's direction.
- Shared docs pages say "Built on Ark UI's X", and the prototypes' API picker says "Ark UI", until the other frameworks
  move.
- The Solid kit has no JSX, so it builds without a Solid compiler. Elements come from `dynamic(…, { static: true })`.
- In Solid, a ref runs before the machine starts and Zag drops events until then, so `usePresence` sends its node a
  microtask after the element settles. Without that, content open from the start skips its exit animation.
- `@zag-js/solid` `next.7` logs `FLUSH_IN_EFFECT_CALLBACK` in development when a collapsible opens. It is harmless.
- Hooks return `{ api, service }`, so `useTabs().value` becomes `useTabs().api.value`, and `.api().value` in Solid.
- Solid 2 removes an attribute that is `false`, so the Solid kit writes `draggable`, `spellcheck` and `contenteditable`
  as words. In our own JSX, write `draggable="false"`.
- `@zag-js/solid` sets `checked` where Zag means `defaultChecked`, so Solid logs `UNCOMMITTED_INPUT_OVERWRITTEN` when a
  checkbox or switch is clicked in development. The state ends up right.
- The Zag demos in `apps/compositions` run `next.3` machines with `@zag-js/solid@next`. Our `tsconfig.solid.json` maps
  the types; whoever copies one sees type errors until `packages/zag/*` moves.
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
- `next.7`'s file upload counts `maxFiles` only with `multiple`.
- A Vue parent passes a new object for an inline prop on every render. A menu's api reads its submenus, so that looped.
  `useStableProps` in `src/vue/props.ts` compares plain objects by content and keeps listeners stable.
- Vite's dev server keeps one `@zag-js/dom-query`. When `next.7` wins, the Vue wheel picker, still on `next.3`, throws
  that `getByTypeahead` is missing. Builds are fine. Moving `packages/zag/*` fixes it.

- A Svelte component is a function of its anchor and its props, so `createParts` wraps one generic `part.svelte` per
  part and hands it the raw props. A bound prop is one with a setter; `$props()` would hide which ones are.
- In Svelte, `api` is a getter on the scope: `tabs.api.value`, as in React. Ark's `useTabs()()` accessors go away.
- The Svelte tests compile inline templates with `svelte/compiler` and run them on `svelte/internal`. A Svelte upgrade
  can break that helper, `tests/svelte/compile.ts`, without breaking the kit.
- In Svelte, Zag `next.7` passes styles as attachments, under symbol keys. Panda's prop splits only copy string keys, so
  a component spreads `{...attachments(props)}` next to the rest of a split. Every new split needs it.
- `LocaleProvider` and `Frame` in `packages/ui/svelte` provide both Ark's context and the kit's. Drop Ark's in wave 4.
- In a Svelte test, an array of several components makes TypeScript compare their types, which takes a minute. Put them
  in a `Record<string, unknown>`.
- The toc's `multiple` is off by default in `next.7`. The `markEveryVisible` trait turns it on in every framework, so
  the toc marks each heading in view, as our docs say.
- A Svelte wrapper binds every model prop, so the kit writes the new value back into it. In a checkbox group that would
  override the group, so `CheckboxRoot` passes no `checked` there.
- In Svelte, Ark's select, combobox, date-picker and color-picker don't see our `Field` and `Fieldset` until wave 4.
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
- [ ] `packages/zag/*` to `next.7`, with the zag demos in `apps/compositions` and `apps/storybook-react`. Vue, Solid and
      Svelte use the same machines through `next.3`, so this waits for them.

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
- [ ] `packages/ui/svelte` 4: overlays and collections.
- [ ] The Svelte adapters in `packages/ark/*`, then remove `@ark-ui/svelte`.
