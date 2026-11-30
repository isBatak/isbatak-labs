# Zag compiler

A Rust compiler that turns Zag machines used from React into specialised inline code. It removes the machine runtime
(service, `bindable`, scope, effect scheduler, `connect` indirection) and emits code React Compiler memoises well.

## Packages

| Package / app              | Path                    | Holds                                                                                |
| -------------------------- | ----------------------- | ------------------------------------------------------------------------------------ |
| `@isbatak/zag-compiler`    | `packages/zag/compiler` | Rust crates (core, napi, wasm), npm binding with per-platform binaries, unplugin     |
| `zag-bench` (private)      | `apps/zag-bench`        | Vite fixtures app in 4 build variants, Playwright runner, Vitest micro bench, report |
| `zag-playground` (private) | `apps/zag-playground`   | Standalone Vite playground on the wasm build                                         |

Layout follows Panda's split: `@pandacss/compiler` (OXC crate shipped through napi-rs, one native package per platform,
`wasm32-wasip1-threads` fallback) and `@pandacss/transformer` (thin `unplugin` facade).

## Decisions

### Input

- Hard machines are in scope from the start; they are the point of the compiler, so the IR is designed around them.
  - M1 is a slice that already touches every runtime feature. Tabs covers keyboard nav, focus and controlled value.
    Popover covers positioning, dismissable layers, portal and focus. Tooltip covers `after` timers and shared global
    state.
  - M2 adds accordion, checkbox, switch, toggle-group, menu (nested menus, typeahead, pointer intent), select, combobox
    (live input, list filtering) and dialog (focus trap, scroll lock).
- Machine features the IR must cover from M1: `after` and `every` timers, `refs`, `computed`, `choose`, entry and exit
  effects with cleanup, `watch` and `track`, `initialState`, guards with `and`/`or`/`not`, and sending to self from
  effects.
- Every machine targets the `@zag-js/core` version in the pnpm catalog (`2.0.0-next.3`). Add each `@zag-js/*` machine to
  the catalog.
- Supported `@zag-js/core` range is pinned. Any other version bails out.
- Detection is automatic: in one component or hook, a `useMachine(x.machine, props)` and
  `x.connect(service, normalizeProps)` pair where `x` is imported from a known `@zag-js/*` package. The machine source
  is resolved with `oxc_resolver` and compiled from the package's published JS. User code does not change.

### Ark UI

Ark components work with no change to user code.

- `@ark-ui/react` (catalog `6.0.0-next.0`) wraps each machine in a hook such as `useTabs`, which builds `machineProps`
  and calls `useMachine(tabs.machine, …)` + `tabs.connect(service, normalizeProps)`. That is the same pair, so the
  plugin transforms these files inside `node_modules` too.
- The Vite plugin removes the packages it handles (`@ark-ui/react`, `@isbatak/ark-*`) from `optimizeDeps`. Otherwise the
  dependency pre-bundle would run before our transform.
- `@isbatak/ark-kit` is generic: `useMachineApi` receives `primitive.machine` as a parameter. The compiler specialises
  it per `definePrimitive(zagModule)` call site, where the module is known statically, and emits one specialised hook
  per widget.
- Ark passes the `api` through context to its parts (`Tabs.Trigger` reads `useTabsContext()`), so in Ark the `api`
  escapes the component. Phase 1 works in Ark as-is. Phase 2 goes through the Zag library manifest and Root/Part pairing
  described below.
- Ark adds parity rules of its own: `useEnvironmentContext().getRootNode`, `useLocaleContext().dir`, `useId` ids, and
  presence or lazy-mount behaviour stay the same.

### Stack

- Rust on OXC: `oxc_parser`, `oxc_semantic`, `oxc_resolver`, `oxc_codegen`, `oxc_sourcemap`.
- napi-rs binding for Node; wasm build of the same core crate for the playground.
- `unplugin` facade. First release supports Vite only (`enforce: "pre"`); Rollup and webpack come free through unplugin.
  A Turbopack loader like `packages/panda/turbopack` comes later, when `apps/www` wants it.

### Compilation

- **Phase 1, machine to hook.** Machine plus `connect` become one specialised React hook per call site: a `useState` per
  bindable, a switch-based `send`, effects and `watch`/`track` inlined, and no service, scope or scheduler objects.
  Machine implementations (actions, guards, effects) are inlined, with `context.set("x", v)` rewritten to the matching
  setter.
- **Phase 2, prop-getter inlining.** `{...api.getXProps(args)}` is inlined into the JSX only when `api` is local to the
  component: used only in its JSX and handlers, and never passed to children, context or hooks. Otherwise that component
  keeps the Phase 1 hook.
- **Phase 2 for Ark (and any Root/Part library).** It follows React Compiler and Panda: there is no general
  cross-component dataflow, and knowledge about libraries comes from a declared manifest.
  - **Per-component compilation.** Each component and hook is compiled on its own, the way React Compiler handles its
    functions. This keeps builds fast and incremental.
  - **Cross-file import folding**, like Panda's `crossFile` (`pandacss_extractor/src/cross_file.rs`). `oxc_resolver`
    plus an export map that handles barrels and `export *` resolves `Tabs.Trigger` → Ark's part module → `@zag-js/tabs`
    `machine`/`connect`.
  - **Zag library manifest**, like Panda's design-system manifest and React Compiler's declared module types. For each
    part it records:
    - which context hook it reads (`useTabsContext`) and which machine that hook carries;
    - which prop getter it spreads (`getTriggerProps`) and which of its props are getter arguments (`value`,
      `disabled`);
    - which props pass through to the DOM.

    We ship manifests for known `@ark-ui/react` versions and for `@isbatak/ark-*`. Libraries can ship their own later. A
    version with no manifest gets Phase 1 only.

  - **Pairing Root with Parts in the same tree.** When `<Tabs.Root>` and its Parts sit in one component's JSX, Root
    becomes the specialised state hook and each Part's props are inlined against it, with no context read and no `api`
    object. Root's literal props drive specialisation. Parts rendered in other components keep reading context against
    the Phase 1 hook. Both paths share the same state, so mixing them is safe.
  - **Escape rule.** If anything other than its own Parts reads the context (`useTabsContext()` in user code, or
    `Tabs.Context` render props), the whole Root falls back to Phase 1, with a diagnostic.
- **Specialisation on literal props.** Literal props (`orientation="horizontal"`, `activationMode="manual"`,
  `loopFocus`) fold guards and remove dead branches, unused events and their keyboard handlers.
- Generated code still imports leaf helpers instead of copying them: `@zag-js/dom-query` and `@zag-js/utils` (`getById`,
  `raf`, focus helpers, `dataAttr`), `@zag-js/popper` (positioning), `@zag-js/dismissable` and
  `@zag-js/interact-outside` (dismissable layers), `@zag-js/focus-trap`, `@zag-js/remove-scroll` and
  `@zag-js/aria-hidden`.
- Timers compile to `setTimeout`/`setInterval` owned by the state that started them and cleared on exit, with the same
  ordering as the runtime.

### Parity

- Full parity with the runtime: the same DOM attributes, SSR-safe ids for hydration, controlled and uncontrolled props,
  and the same callbacks fired in the same order.

### Bailouts

Uses React Compiler's model.

- Bailouts happen per call site. An unsupported construct keeps that call site on the Zag runtime and emits a diagnostic
  naming the construct.
- `panicThreshold: "none" | "critical" | "all"`. CI and the benchmark use `"all"`.
- A `"use no zag"` directive opts a component out.

### React Compiler

- Separate pass. zag-compiler runs first (`enforce: "pre"`); React Compiler runs afterwards through
  `@vitejs/plugin-react` `compiler: true`, which uses `oxc_react_compiler` (OXC's vendored copy of the Rust port in
  `facebook/react/compiler/crates`).
- Our output must compile under React Compiler without bailouts. A test enforces it.

### Correctness

- Differential tests: run the same interaction scripts against the runtime and compiled variants, and compare DOM
  snapshots and fired callbacks (`onValueChange`, `onFocusChange`, …) after every step.
- `insta` snapshot tests for generated code in the Rust crate.

### Benchmark

- 4 build variants of the same fixtures: runtime, RC only, zag only, zag + RC.
- Browser suite: Playwright on Chromium drives fixed scripts (mount, N keyboard and click interactions). It records
  scripting time, React Profiler commit durations, render counts and heap.
- Micro suite: Vitest bench in Node for pure transition cost.
- Bundle size per variant, gzip.
- Fixture: a realistic dashboard that combines every in-scope machine.
  - Layout: tabbed sections, an accordion settings panel with checkboxes, switches and toggle-groups, and a data list
    with row menus. The toolbar has a select and a combobox filter, rows have tooltips, and popover and dialog editors
    open from the list.
  - Unrelated parent re-renders stress memoisation.
  - Built twice: with raw Zag hooks (`useMachine` + `connect` in user code) and with Ark components. Both builds run in
    all 4 variants.
  - M1 runs the tabs, popover and tooltip parts.
- `pnpm bench` builds the variants, runs N iterations per scenario, and writes JSON plus a static HTML report with
  median, p95, confidence intervals and charts. Runs locally only; a CI job may come later.

### Playground

Modelled on the React Compiler playground.

- Input: component source, plus an editable machine tab. Upstream machines (tabs, accordion, …) are bundled as presets.
- Output tabs: Machine IR (states, transitions, bindables) with a statechart view, every pass dump, generated JS, and JS
  after React Compiler.
- Live preview: runtime and compiled side by side, with an interaction log and a render-count overlay.
- Shows bailout diagnostics.
- State is stored in the URL hash with lz-string, so links can be shared.

## Out of scope for now

- General interprocedural analysis: following `api` through arbitrary props, hooks or contexts that no manifest
  describes.
- Turbopack and Next.js integration.
- Solid, Vue, Svelte, Preact and Lit adapters.

## Todo

### M1: tabs, popover, tooltip, Phase 1

- [ ] Cargo workspace in `packages/zag/compiler`, `rust-toolchain.toml`, pnpm scripts that call cargo
- [ ] Core crate: resolve and parse the machines, build the Machine IR covering timers, refs, computed, effects with
      cleanup, watch/track and guard combinators, and report unsupported constructs
- [ ] Codegen: machine plus connect into a specialised hook, with source maps
- [ ] Call-site detection and rewrite in user modules and in `@ark-ui/react` hooks; `"use no zag"`; `panicThreshold`
- [ ] `@isbatak/ark-kit` `definePrimitive` specialisation per call site
- [ ] napi binding and wasm build; unplugin facade with the Vite plugin; `optimizeDeps` exclusion for handled packages
- [ ] Differential tests for Ark Tabs, Popover and Tooltip (runtime vs compiled)
- [ ] `insta` snapshots for the tabs, popover and tooltip output
- [ ] Differential tests for tabs, popover and tooltip (runtime vs compiled), with fake timers for tooltip delays and
      checks on positioning and dismiss outcomes for popover
- [ ] Test that React Compiler compiles our output without bailouts
- [ ] `apps/zag-bench`: tabs, popover and tooltip fixtures, 4 variants, Playwright and Vitest suites, JSON and HTML
      report
- [ ] `apps/zag-playground`: editors, pass dumps, statechart view, side-by-side preview, URL-hash sharing
- [ ] First benchmark numbers recorded here

### M2: dashboard, Phase 1

- [ ] accordion, checkbox, switch, toggle-group, menu, select, combobox and dialog compile with no bailouts
- [ ] Differential tests for each
- [ ] Dashboard fixture in `apps/zag-bench`
- [ ] Benchmark numbers recorded here (the baseline for M3)

### M3: Phase 2 and specialisation, raw Zag and Ark

- [ ] Escape analysis for `api`; inline prop getters into the JSX
- [ ] Literal-prop specialisation: fold guards, remove dead branches, events and handlers
- [ ] Cross-file import folding: export map with barrels and `export *`, resolved through `oxc_resolver`
- [ ] Zag library manifest format and loader; manifests for `@ark-ui/react` and `@isbatak/ark-*` covering every in-scope
      machine
- [ ] Root/Part pairing in one JSX tree; Parts in other components fall back to context; escape rule with diagnostics
- [ ] Differential tests for each Ark Root/Part pair, covering paired, split across components and escaped context
- [ ] Check the name of React Compiler's module-type declaration option (`moduleTypeProvider`?) in
      `facebook/react/compiler/crates`, and align the manifest's naming with it
- [ ] Benchmark against the M2 baseline

### Later

- [ ] Turbopack loader for `apps/www`
- [ ] Optional CI benchmark job
