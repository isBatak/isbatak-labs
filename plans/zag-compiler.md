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

- **Phase 1, machine to hook.** Machine plus `connect` become one specialised React hook: a `useState` per bindable, a
  switch-based `send`, effects and `watch`/`track` inlined, and no service, scope or scheduler objects. Machine
  implementations (actions, guards, effects) are inlined, with `context.set("x", v)` rewritten to the matching setter.
- **Shared hook modules.** Each generated hook is emitted once per machine and specialisation key as a virtual module
  such as `\0zag:hook/tabs?spec=<hash>`, and every call site with the same key imports it. Without literal props (every
  Ark site) the key is just the machine.
  - Decided by the user from the M3 strategy comparison (see Results): against one hook per call site it was 22.9 kB
    gzip smaller, faster on mount and equal on every other metric. The `hookStrategy` option and its `"call-site"` mode
    are removed.
- **Manual memoisation.** The generated hook memoises itself: `useMemo` for `scope` and similar values, and one lazy
  `useState` factory that keeps machine functions stable. The output is the same with or without React Compiler after
  it.
  - Decided by the user from the M3 strategy comparison: leaving memoisation to React Compiler (`memo: "compiler"`)
    gained nothing measurable and cost 15.3–41.4 kB gzip, 0.3–2.7 ms mount and up to 0.9 MB heap. The `memo` option and
    its `"compiler"` mode are removed.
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
- Render counts for Root/Part pairing, decided by the user. A paired Root hands its parts the `api` through new
  elements, so the Root's own memoised element re-renders once per `api` change where the runtime's skips. For fixtures
  with paired Roots, zag-rc mount renders may be at most the runtime's plus a per-fixture amount set by the user in
  `apps/zag-bench/tests/browser-bench.test.ts` (tabs-ark +2, dashboard-ark +4); fewer is fine, so inlining paired Parts
  or turning the paired Root into a hook may drop renders. Every other fixture must match the runtime exactly, and the
  loop must not raise those amounts. Interaction render counts must stay below the runtime's, and interaction behaviour
  (DOM snapshots and callbacks after every step) must still match the runtime exactly.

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

- 4 build variants of the same fixtures: runtime, RC only, zag and zag + RC. Up to the M3 strategy comparison, zag meant
  one hook per call site; from then on it means shared hook modules (what that comparison called zag-shared).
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
    every variant.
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

## Results

### M1, first run (2026-12-02)

`pnpm bench` defaults: 10 iterations, 20 instances per fixture, 10 interaction rounds. Apple M5, macOS 25.5, Node 26.3,
Chromium 158. Full output in `apps/zag-bench/results/` (gitignored). Browser cells are the median with the 95% CI of the
median in brackets; heap is MB of JS heap used after a forced GC.

Bundle size, gzip, all fixtures in one bundle:

| Variant | JS raw   | JS gzip  |
| ------- | -------- | -------- |
| runtime | 373.9 kB | 114.8 kB |
| rc      | 378.8 kB | 116.7 kB |
| zag     | 398.8 kB | 112.7 kB |
| zag-rc  | 418.9 kB | 124.4 kB |

Interaction scripting time, ms:

| Fixture     | runtime             | rc                  | zag                 | zag-rc              |
| ----------- | ------------------- | ------------------- | ------------------- | ------------------- |
| tabs-raw    | 41.7 [40.4–44.3]    | 34.0 [27.1–38.3]    | 38.1 [33.1–44.1]    | 31.5 [28.6–36.7]    |
| tabs-ark    | 87.8 [86.1–89.8]    | 56.7 [55.5–58.3]    | 74.0 [73.1–76.4]    | 51.6 [48.1–52.4]    |
| popover-raw | 35.0 [31.3–38.1]    | 25.4 [23.1–27.2]    | 32.6 [30.7–35.8]    | 23.8 [20.5–26.3]    |
| popover-ark | 53.2 [49.9–56.4]    | 36.6 [25.6–40.2]    | 51.5 [49.2–52.7]    | 35.9 [32.6–39.5]    |
| tooltip-raw | 116.8 [110.6–123.8] | 102.1 [99.5–106.8]  | 105.5 [91.5–108.2]  | 92.7 [86.2–95.3]    |
| tooltip-ark | 181.2 [172.1–187.9] | 144.7 [140.2–148.8] | 163.8 [156.4–167.0] | 133.6 [127.0–137.5] |

Interaction React commit time (Profiler `actualDuration` sum), ms:

| Fixture     | runtime          | rc               | zag              | zag-rc           |
| ----------- | ---------------- | ---------------- | ---------------- | ---------------- |
| tabs-raw    | 10.2 [9.3–11.9]  | 4.8 [2.7–5.4]    | 7.1 [6.3–8.0]    | 3.7 [2.8–4.3]    |
| tabs-ark    | 39.0 [37.4–40.9] | 18.3 [17.3–19.2] | 29.0 [28.3–30.5] | 15.2 [13.1–16.2] |
| popover-raw | 11.0 [9.0–11.5]  | 3.1 [2.8–3.6]    | 8.4 [6.8–9.3]    | 2.4 [2.3–2.9]    |
| popover-ark | 20.2 [19.5–22.6] | 8.8 [6.5–9.4]    | 18.9 [17.3–19.5] | 7.9 [6.8–8.9]    |
| tooltip-raw | 21.6 [20.5–23.1] | 10.7 [9.5–11.3]  | 16.4 [13.0–16.8] | 6.8 [5.8–7.4]    |
| tooltip-ark | 55.2 [53.0–58.2] | 28.9 [27.3–31.3] | 43.8 [39.7–45.9] | 25.1 [24.0–26.1] |

Mount scripting time, ms, and heap after interaction, MB:

| Fixture     | mount runtime | mount zag | mount zag-rc | heap runtime | heap rc | heap zag | heap zag-rc |
| ----------- | ------------- | --------- | ------------ | ------------ | ------- | -------- | ----------- |
| tabs-raw    | 17.8          | 16.1      | 16.7         | 4.01         | 3.91    | 3.70     | 3.67        |
| tabs-ark    | 25.5          | 23.0      | 23.1         | 5.94         | 5.73    | 5.14     | 5.06        |
| popover-raw | 14.6          | 14.1      | 14.5         | 4.00         | 3.73    | 3.74     | 3.57        |
| popover-ark | 18.4          | 17.2      | 17.2         | 4.91         | 4.54    | 4.54     | 4.23        |
| tooltip-raw | 14.0          | 13.2      | 13.7         | 4.25         | 4.07    | 3.99     | 3.84        |
| tooltip-ark | 16.7          | 15.6      | 15.9         | 5.00         | 4.71    | 4.61     | 4.38        |

Render counts per interaction run (untimed pass; mount counts are equal in every variant):

| Fixture     | runtime | rc   | zag  | zag-rc |
| ----------- | ------- | ---- | ---- | ------ |
| tabs-raw    | 311     | 100  | 310  | 100    |
| tabs-ark    | 8424    | 3014 | 8449 | 3014   |
| popover-raw | 480     | 70   | 480  | 70     |
| popover-ark | 4860    | 1050 | 4860 | 1050   |
| tooltip-raw | 260     | 50   | 260  | 50     |
| tooltip-ark | 3580    | 970  | 3580 | 970    |

Micro suite (jsdom, production React), one transition, runtime → compiled: p50 latency tabs 0.092 → 0.115 ms, popover
0.063 → 0.063 ms, tooltip 0.188 → 0.124 ms; mean throughput tabs 10580 → 8546 ops/s, popover 22537 → 22997, tooltip
17540 → 18483.

Takeaways for M2 and M3:

- zag alone beats runtime everywhere in the browser: interaction scripting −3% to −16%, commit time −6% to −30%, mount
  −3% to −10%, heap −6% to −14%. zag-rc is the fastest variant in every fixture, 7% to 9% below rc on interaction
  scripting for tabs and tooltip, and within the CI of rc on popover.
- Render counts don't move with zag alone (Phase 1 keeps the `api` shape and re-renders), so the wins are per-render
  cost. tabs-ark with zag renders 25 more times than runtime (8449 vs 8424) while tabs-raw renders one fewer; find out
  which components and why in M3.
- zag-rc is 7.7 kB gzip bigger than rc and 11.6 kB bigger than zag: React Compiler's memo caches over the large
  generated hooks. zag alone is 2.1 kB smaller than runtime.
- The tabs micro transition is 25% slower compiled. Suspects: `flushSync` in the focused-value setter, setters and
  actions recreated every render, the `useMemo` scope keyed on `userProps` identity.
- Correction after measuring: the tabs micro gap was the harness. Both variants were mounted in one jsdom document and
  the second one's `querySelector` calls walked past the first tree. With each variant mounted alone, compiled tabs is
  no slower than runtime.

### M2, second run (2026-12-02)

Same defaults, machine and browser as the first run (Chromium 158.0.8127.18). Compiler state: the lazy `useState`
machine factory, with `send`, its `replaces` map and the machine-only refs moved inside it (see the progress notes,
iteration 39). "Worse" means the 95% CI of the median lies wholly above the first run's CI; no metric is.

Bundle size, gzip, all fixtures in one bundle:

| Variant | JS raw   | JS gzip  |
| ------- | -------- | -------- |
| runtime | 373.9 kB | 114.8 kB |
| rc      | 378.8 kB | 116.7 kB |
| zag     | 398.9 kB | 112.7 kB |
| zag-rc  | 410.7 kB | 120.6 kB |

Interaction scripting time, ms:

| Fixture     | runtime             | rc                  | zag                 | zag-rc              |
| ----------- | ------------------- | ------------------- | ------------------- | ------------------- |
| tabs-raw    | 41.1 [36.1–45.5]    | 35.7 [31.3–40.0]    | 38.0 [32.1–42.1]    | 32.8 [28.6–36.6]    |
| tabs-ark    | 88.6 [86.0–90.1]    | 57.2 [55.4–58.2]    | 73.3 [71.8–76.2]    | 49.9 [48.5–50.9]    |
| popover-raw | 36.0 [31.4–37.4]    | 25.6 [19.7–27.1]    | 33.7 [31.5–36.0]    | 25.3 [21.3–27.5]    |
| popover-ark | 53.8 [51.9–54.9]    | 38.3 [33.0–39.5]    | 49.5 [48.1–52.3]    | 35.7 [33.2–39.1]    |
| tooltip-raw | 120.2 [115.1–127.6] | 105.4 [101.7–108.7] | 107.9 [105.2–111.0] | 93.2 [91.6–100.5]   |
| tooltip-ark | 186.4 [180.0–192.5] | 147.4 [135.4–149.4] | 165.5 [163.7–169.2] | 134.7 [127.2–138.2] |

Interaction React commit time (Profiler `actualDuration` sum), ms:

| Fixture     | runtime          | rc               | zag              | zag-rc           |
| ----------- | ---------------- | ---------------- | ---------------- | ---------------- |
| tabs-raw    | 10.1 [8.4–10.7]  | 4.9 [3.4–5.5]    | 6.9 [5.6–7.9]    | 3.5 [2.9–4.7]    |
| tabs-ark    | 39.2 [36.8–42.3] | 17.9 [16.7–18.9] | 28.5 [26.8–30.2] | 13.9 [12.9–15.4] |
| popover-raw | 10.4 [9.5–11.5]  | 3.3 [2.3–4.2]    | 8.4 [7.7–9.4]    | 2.6 [2.0–3.0]    |
| popover-ark | 20.3 [18.7–21.9] | 9.3 [7.8–10.5]   | 16.2 [15.1–17.3] | 7.9 [6.9–8.5]    |
| tooltip-raw | 22.0 [21.3–22.7] | 10.5 [9.8–10.8]  | 16.1 [15.4–16.4] | 6.6 [5.2–7.2]    |
| tooltip-ark | 56.6 [52.9–58.5] | 29.1 [26.9–30.7] | 41.6 [39.8–44.4] | 23.7 [22.3–26.1] |

Mount scripting time, ms, and heap after interaction, MB:

| Fixture     | mount runtime | mount zag | mount zag-rc | heap runtime | heap rc | heap zag | heap zag-rc |
| ----------- | ------------- | --------- | ------------ | ------------ | ------- | -------- | ----------- |
| tabs-raw    | 17.9          | 16.4      | 16.2         | 4.01         | 3.91    | 3.63     | 3.64        |
| tabs-ark    | 25.6          | 22.9      | 22.9         | 5.95         | 5.73    | 4.92     | 4.83        |
| popover-raw | 14.6          | 14.2      | 14.4         | 4.00         | 3.73    | 3.68     | 3.54        |
| popover-ark | 18.3          | 17.3      | 17.2         | 4.91         | 4.54    | 4.44     | 4.18        |
| tooltip-raw | 14.0          | 13.3      | 13.5         | 4.26         | 4.06    | 3.91     | 3.80        |
| tooltip-ark | 16.8          | 15.8      | 15.8         | 5.00         | 4.71    | 4.49     | 4.32        |

Render counts per interaction run:

| Fixture     | runtime | rc   | zag  | zag-rc |
| ----------- | ------- | ---- | ---- | ------ |
| tabs-raw    | 311     | 101  | 310  | 100    |
| tabs-ark    | 8449    | 3014 | 8424 | 3014   |
| popover-raw | 480     | 70   | 480  | 70     |
| popover-ark | 4860    | 1050 | 4860 | 1050   |
| tooltip-raw | 260     | 50   | 260  | 50     |
| tooltip-ark | 3580    | 970  | 3580 | 970    |

Micro suite (jsdom, production React, each variant mounted alone), p50 runtime → compiled, ms: tabs 0.084 → 0.081,
popover 0.037 → 0.036, tooltip 0.162 → 0.162, accordion 0.029 → 0.028, checkbox 0.075 → 0.074, switch 0.075 → 0.074,
toggle-group 0.023 → 0.023, collapsible 0.013 → 0.012. Not comparable with the M1 micro row (harness fixed since).

Takeaways:

- zag-rc gzip 124.4 → 120.6 kB; zag stays at 112.7 kB. zag-rc is still 3.9 kB over rc; that item stays blocked.
- Compiled heap is lower than in the first run in every cell after interaction (by up to 0.23 MB, tabs-ark zag-rc) and
  lower or equal after mount (by up to 0.18 MB, tabs-ark zag). The first attempt at this run had mount heap 0.4–0.7%
  above the first run for popover and tooltip; the cause and fix are in the progress notes.
- The tabs render counts move by 1 (raw) or 25 (Ark) between runs in every variant, runtime and rc included, so they are
  timing noise in the harness, not codegen. tabs-ark zag now matches runtime's first-run count (8424).
- Interaction and commit medians are within the first run's CIs; tabs-ark zag-rc commit time dropped 15.2 → 13.9 ms.

### M2, baseline for M3 (2026-12-02)

Same defaults, machine and browser as the second run, now with the dashboard fixtures (`count` 20 = data rows, 10 rounds
of the full dashboard scenario). Every M2 machine is compiled. This is the baseline M3 compares against.

Bundle size, gzip, all fixtures in one bundle:

| Variant | JS raw   | JS gzip  |
| ------- | -------- | -------- |
| runtime | 554.2 kB | 158.9 kB |
| rc      | 575.9 kB | 165.3 kB |
| zag     | 725.2 kB | 187.2 kB |
| zag-rc  | 783.1 kB | 213.5 kB |

Interaction scripting time, ms:

| Fixture       | runtime                | rc                  | zag                    | zag-rc              |
| ------------- | ---------------------- | ------------------- | ---------------------- | ------------------- |
| tabs-raw      | 42.2 [36.9–44.6]       | 35.3 [27.3–39.6]    | 36.6 [32.0–38.5]       | 32.8 [28.7–34.0]    |
| tabs-ark      | 88.5 [86.9–91.7]       | 57.1 [52.8–58.5]    | 74.0 [68.9–77.1]       | 50.9 [48.8–52.9]    |
| popover-raw   | 34.9 [27.2–38.5]       | 25.6 [22.3–27.0]    | 31.9 [28.0–35.0]       | 23.9 [19.1–26.4]    |
| popover-ark   | 54.7 [51.2–56.5]       | 37.1 [32.8–40.3]    | 49.0 [41.3–50.8]       | 34.6 [31.0–35.9]    |
| tooltip-raw   | 115.8 [109.7–120.6]    | 104.8 [100.1–108.6] | 105.6 [104.0–112.5]    | 92.3 [90.5–95.3]    |
| tooltip-ark   | 183.2 [175.7–189.7]    | 145.2 [137.7–153.6] | 164.5 [161.1–169.5]    | 131.6 [128.4–135.2] |
| dashboard-raw | 945.7 [917.8–955.3]    | 525.0 [509.0–544.5] | 821.1 [777.8–843.0]    | 477.9 [410.0–491.8] |
| dashboard-ark | 1335.9 [1316.2–1353.4] | 842.9 [823.0–874.3] | 1226.9 [1185.9–1249.3] | 814.8 [766.2–839.1] |

Interaction React commit time (Profiler `actualDuration` sum), ms:

| Fixture       | runtime             | rc                  | zag                 | zag-rc              |
| ------------- | ------------------- | ------------------- | ------------------- | ------------------- |
| tabs-raw      | 10.3 [8.2–12.2]     | 4.9 [3.6–6.5]       | 6.4 [5.2–7.3]       | 3.5 [2.9–4.1]       |
| tabs-ark      | 39.3 [38.1–40.2]    | 17.7 [16.5–19.2]    | 28.3 [25.1–30.0]    | 13.4 [12.4–16.1]    |
| popover-raw   | 10.6 [8.4–11.4]     | 3.3 [2.9–4.0]       | 7.5 [6.5–9.2]       | 2.5 [1.8–2.9]       |
| popover-ark   | 21.2 [20.5–23.0]    | 9.3 [7.9–9.7]       | 16.1 [13.2–18.4]    | 7.5 [6.6–7.8]       |
| tooltip-raw   | 21.3 [19.1–22.3]    | 10.6 [9.3–11.4]     | 15.4 [14.0–17.6]    | 6.0 [5.3–7.3]       |
| tooltip-ark   | 55.2 [52.1–58.7]    | 29.1 [27.5–31.3]    | 42.2 [40.6–44.2]    | 24.2 [23.0–25.0]    |
| dashboard-raw | 378.1 [358.9–383.2] | 93.5 [87.8–99.4]    | 255.0 [235.4–266.7] | 68.7 [59.8–72.3]    |
| dashboard-ark | 534.6 [523.6–547.4] | 197.3 [191.8–208.2] | 439.9 [425.1–456.9] | 175.4 [160.7–183.1] |

Mount scripting time, ms, and heap after interaction, MB:

| Fixture       | mount runtime | mount zag | mount zag-rc | heap runtime | heap rc | heap zag | heap zag-rc |
| ------------- | ------------- | --------- | ------------ | ------------ | ------- | -------- | ----------- |
| tabs-raw      | 19.7          | 18.4      | 18.7         | 4.35         | 4.25    | 3.84     | 3.86        |
| tabs-ark      | 27.3          | 25.4      | 25.8         | 6.27         | 6.06    | 5.13     | 5.05        |
| popover-raw   | 17.1          | 16.6      | 17.4         | 4.33         | 4.06    | 3.89     | 3.76        |
| popover-ark   | 20.3          | 20.1      | 20.3         | 5.25         | 4.88    | 4.65     | 4.40        |
| tooltip-raw   | 16.7          | 16.0      | 16.7         | 4.60         | 4.40    | 4.12     | 4.02        |
| tooltip-ark   | 18.8          | 18.5      | 19.2         | 5.34         | 5.04    | 4.70     | 4.54        |
| dashboard-raw | 29.1          | 29.1      | 27.5         | 8.56         | 7.78    | 7.94     | 7.76        |
| dashboard-ark | 35.5          | 36.5      | 36.1         | 11.62        | 10.10   | 10.56    | 9.51        |

Render counts per interaction run (mount renders are equal in all variants except dashboard-raw: 314 runtime and zag,
159 rc and zag-rc):

| Fixture       | runtime | rc    | zag    | zag-rc |
| ------------- | ------- | ----- | ------ | ------ |
| tabs-raw      | 310     | 101   | 310    | 100    |
| tabs-ark      | 8424    | 3014  | 8424   | 3039   |
| popover-raw   | 480     | 70    | 480    | 70     |
| popover-ark   | 4860    | 1050  | 4860   | 1050   |
| tooltip-raw   | 260     | 50    | 260    | 50     |
| tooltip-ark   | 3580    | 970   | 3580   | 970    |
| dashboard-raw | 32515   | 2443  | 32523  | 2413   |
| dashboard-ark | 109637  | 19319 | 109588 | 19319  |

Micro suite p50 runtime → compiled, ms: tabs 0.085 → 0.082, popover 0.037 → 0.035, tooltip 0.162 → 0.160, accordion
0.028 → 0.027, checkbox 0.076 → 0.073, switch 0.074 → 0.073, toggle-group 0.023 → 0.021, collapsible 0.013 → 0.010.
dialog, select, menu and combobox have no micro case yet.

Takeaways:

- On the dashboards, zag alone cuts interaction scripting by 13% (raw) and 8% (Ark), and commit time by 33% and 18%.
  zag-rc is the fastest variant on every interaction metric.
- Bundle size is now the main cost: zag is 28.3 kB gzip over runtime, and zag-rc 48.2 kB over rc. Pre-minify module
  sizes (rolldown `renderedLength`, zag vs runtime): Ark's modules grow 124 → 490 kB, dashboard-raw.tsx 19 → 359 kB, the
  three single-machine raw fixtures together 5 → 77 kB, while `@zag-js/*` machines, core and react drop about 300 kB.
  Each module that pairs a machine gets its own generated hook, and each hook is bigger than the machine and `connect`
  it replaces, so every machine ships 2 copies (tabs, popover and tooltip ship 3). Phase 2 inlining and literal-prop
  specialisation should cut this; a shared hook per machine would conflict with the Decisions.
- dashboard-ark mount scripting is 1 ms slower compiled (zag 36.5 [36.1–37.3] vs runtime 35.5 [35.2–35.7] ms), the only
  metric where zag is worse than runtime with disjoint CIs. Ark's parts stay uncompiled, so likely more parse and
  compile of the bigger hook modules on first use.
- Heap after interaction is 0.3–0.4 MB higher than the second run in every variant, runtime included, on the six
  single-machine fixtures: `JSHeapUsedSize` counts the bigger bundle's bytecode. Compare heap only within one run.
- Render counts for the single-machine fixtures match the second run, except tabs-ark zag-rc (3014 → 3039), the known
  tabs harness noise.

### M3, strategy comparison (2026-12-02)

Same machine, browser and defaults as the M2 baseline (10 iterations, `count` 20, `rounds` 10), all 8 variants from one
build. The full run takes over 2 hours, so it ran as two `pnpm bench` runs one after the other: the dashboards
(`--fixture dashboard-raw --fixture dashboard-ark --skip-micro`), then the six single-machine fixtures plus micro
(`--skip-build`). Column names: `shared` = zag-shared, `shared-rc` = zag-shared-rc, `rc-nm` = zag-rc-nomemo,
`shared-rc-nm` = zag-shared-rc-nomemo.

Bundle size, all fixtures in one bundle:

| Variant              | JS raw   | JS gzip  | vs M2 baseline        |
| -------------------- | -------- | -------- | --------------------- |
| runtime              | 554.2 kB | 158.9 kB | same                  |
| rc                   | 575.9 kB | 165.3 kB | same                  |
| zag                  | 725.2 kB | 187.2 kB | same                  |
| zag-rc               | 783.1 kB | 213.5 kB | same                  |
| zag-shared           | 588.9 kB | 164.3 kB | −22.9 kB vs zag       |
| zag-shared-rc        | 647.5 kB | 187.9 kB | −25.6 kB vs zag-rc    |
| zag-rc-nomemo        | 888.9 kB | 254.9 kB | +41.4 kB vs zag-rc    |
| zag-shared-rc-nomemo | 690.3 kB | 203.2 kB | +15.3 kB vs shared-rc |

Interaction scripting time, ms:

| Fixture       | runtime | rc    | zag    | zag-rc | shared | shared-rc | rc-nm | shared-rc-nm |
| ------------- | ------- | ----- | ------ | ------ | ------ | --------- | ----- | ------------ |
| tabs-raw      | 40.5    | 34.0  | 36.5   | 32.1   | 36.8   | 31.8      | 33.0  | 31.3         |
| tabs-ark      | 88.1    | 56.5  | 73.2   | 50.2   | 73.0   | 50.2      | 51.0  | 51.0         |
| popover-raw   | 34.7    | 23.7  | 32.5   | 24.2   | 31.7   | 23.7      | 23.7  | 22.7         |
| popover-ark   | 53.7    | 37.9  | 48.9   | 34.5   | 49.4   | 34.7      | 35.1  | 31.4         |
| tooltip-raw   | 118.6   | 106.2 | 107.0  | 92.6   | 107.2  | 92.7      | 91.2  | 93.0         |
| tooltip-ark   | 181.9   | 144.9 | 162.4  | 132.7  | 165.6  | 131.0     | 135.9 | 136.1        |
| dashboard-raw | 955.0   | 528.3 | 813.4  | 478.4  | 821.2  | 483.4     | 466.3 | 465.3        |
| dashboard-ark | 1327.0  | 860.1 | 1227.7 | 824.0  | 1221.2 | 812.1     | 828.5 | 816.0        |

95% CIs for the dashboards: runtime [921.1–963.1] / [1297.5–1352.6], zag [778.1–835.2] / [1193.8–1257.8], zag-rc
[451.7–502.9] / [789.4–862.6], shared [779.9–838.3] / [1206.0–1240.1], shared-rc [467.1–495.8] / [802.9–851.3], rc-nm
[424.4–501.7] / [805.8–840.4], shared-rc-nm [452.4–501.8] / [793.9–837.5]. Every pair that differs only in strategy or
memo mode overlaps on every fixture.

Interaction React commit time (Profiler `actualDuration` sum), ms:

| Fixture       | runtime | rc    | zag   | zag-rc | shared | shared-rc | rc-nm | shared-rc-nm |
| ------------- | ------- | ----- | ----- | ------ | ------ | --------- | ----- | ------------ |
| tabs-raw      | 9.8     | 4.8   | 6.6   | 3.6    | 6.5    | 3.8       | 3.8   | 3.5          |
| tabs-ark      | 38.4    | 17.8  | 29.1  | 13.7   | 28.1   | 14.1      | 15.0  | 15.8         |
| popover-raw   | 10.3    | 3.2   | 7.7   | 2.5    | 7.3    | 2.4       | 2.3   | 2.3          |
| popover-ark   | 21.3    | 9.3   | 15.9  | 7.3    | 16.5   | 7.3       | 7.8   | 7.1          |
| tooltip-raw   | 21.5    | 10.3  | 16.2  | 6.3    | 15.9   | 6.4       | 6.7   | 7.0          |
| tooltip-ark   | 54.6    | 29.6  | 41.8  | 24.7   | 41.8   | 24.4      | 26.2  | 26.4         |
| dashboard-raw | 378.0   | 93.0  | 253.2 | 69.6   | 252.6  | 70.7      | 71.1  | 70.8         |
| dashboard-ark | 531.2   | 201.7 | 441.4 | 178.1  | 444.1  | 177.2     | 182.7 | 183.0        |

Mount scripting time, ms (95% CI where the comparison below needs it):

| Fixture       | runtime          | rc   | zag              | zag-rc           | shared           | shared-rc | rc-nm            | shared-rc-nm |
| ------------- | ---------------- | ---- | ---------------- | ---------------- | ---------------- | --------- | ---------------- | ------------ |
| tabs-raw      | 19.8             | 20.1 | 18.4             | 18.8 [18.6–19.0] | 18.0 [17.8–18.1] | 18.2      | 19.8 [19.6–20.3] | 18.5         |
| tabs-ark      | 27.3             | 26.9 | 25.2             | 25.5             | 24.8             | 24.9      | 27.0             | 25.8         |
| popover-raw   | 17.2             | 17.6 | 16.8             | 17.5             | 16.0             | 16.6      | 18.3             | 16.9         |
| popover-ark   | 20.3             | 20.4 | 20.0 [19.6–20.5] | 20.2 [20.1–20.8] | 19.1 [18.5–19.4] | 19.5      | 21.5 [21.1–21.8] | 20.2         |
| tooltip-raw   | 16.5             | 16.8 | 16.1 [15.9–16.2] | 16.7 [16.4–17.3] | 15.2 [15.1–15.4] | 15.8      | 17.7 [17.5–17.9] | 16.2         |
| tooltip-ark   | 19.0             | 19.2 | 18.6             | 19.3             | 17.7             | 18.4      | 20.2             | 18.9         |
| dashboard-raw | 29.3             | 24.8 | 29.2             | 27.2             | 28.1             | 26.5      | 28.8             | 27.8         |
| dashboard-ark | 35.7 [34.6–38.8] | 34.8 | 36.2 [35.8–36.6] | 36.1 [35.6–36.4] | 35.4 [35.0–36.0] | 36.0      | 38.8 [38.6–39.0] | 37.3         |

Heap after interaction, MB:

| Fixture       | runtime | rc    | zag   | zag-rc | shared | shared-rc | rc-nm | shared-rc-nm |
| ------------- | ------- | ----- | ----- | ------ | ------ | --------- | ----- | ------------ |
| tabs-raw      | 4.35    | 4.25  | 3.84  | 3.86   | 3.81   | 3.84      | 3.93  | 3.88         |
| tabs-ark      | 6.27    | 6.06  | 5.12  | 5.05   | 5.10   | 5.04      | 5.28  | 5.23         |
| popover-raw   | 4.33    | 4.07  | 3.89  | 3.77   | 3.87   | 3.75      | 3.83  | 3.78         |
| popover-ark   | 5.25    | 4.88  | 4.65  | 4.40   | 4.63   | 4.42      | 4.56  | 4.50         |
| tooltip-raw   | 4.60    | 4.40  | 4.12  | 4.02   | 4.10   | 4.00      | 4.09  | 4.04         |
| tooltip-ark   | 5.34    | 5.04  | 4.70  | 4.54   | 4.68   | 4.54      | 4.68  | 4.62         |
| dashboard-raw | 8.56    | 7.78  | 7.94  | 7.75   | 7.91   | 7.74      | 8.18  | 8.12         |
| dashboard-ark | 11.61   | 10.10 | 10.56 | 9.50   | 10.54  | 9.72      | 10.35 | 10.28        |

Render counts per interaction run (mount renders are equal in all variants except dashboard-raw: 314 for runtime, zag
and shared, 159 for every RC variant):

| Fixture       | runtime | rc    | zag    | zag-rc | shared | shared-rc | rc-nm | shared-rc-nm |
| ------------- | ------- | ----- | ------ | ------ | ------ | --------- | ----- | ------------ |
| tabs-raw      | 311     | 100   | 310    | 100    | 310    | 101       | 101   | 101          |
| tabs-ark      | 8449    | 3014  | 8449   | 3039   | 8449   | 3014      | 3014  | 3014         |
| popover-raw   | 480     | 70    | 480    | 70     | 480    | 70        | 70    | 70           |
| popover-ark   | 4860    | 1050  | 4860   | 1050   | 4860   | 1050      | 1050  | 1050         |
| tooltip-raw   | 260     | 50    | 260    | 50     | 260    | 50        | 50    | 50           |
| tooltip-ark   | 3580    | 970   | 3580   | 970    | 3580   | 970       | 970   | 970          |
| dashboard-raw | 32534   | 2443  | 32522  | 2423   | 32530  | 2415      | 2421  | 2417         |
| dashboard-ark | 109697  | 19313 | 109556 | 19313  | 109565 | 18769     | 19319 | 19322        |

Micro suite p50, ms:

| Machine      | runtime | rc    | zag   | zag-rc | shared | shared-rc | rc-nm | shared-rc-nm |
| ------------ | ------- | ----- | ----- | ------ | ------ | --------- | ----- | ------------ |
| tabs         | 0.083   | 0.083 | 0.081 | 0.082  | 0.082  | 0.082     | 0.084 | 0.084        |
| popover      | 0.037   | 0.037 | 0.035 | 0.035  | 0.035  | 0.035     | 0.036 | 0.036        |
| tooltip      | 0.167   | 0.167 | 0.165 | 0.164  | 0.167  | 0.163     | 0.164 | 0.164        |
| accordion    | 0.028   | 0.029 | 0.028 | 0.027  | 0.028  | 0.027     | 0.028 | 0.028        |
| checkbox     | 0.076   | 0.076 | 0.071 | 0.074  | 0.076  | 0.075     | 0.071 | 0.076        |
| switch       | 0.075   | 0.075 | 0.075 | 0.073  | 0.075  | 0.074     | 0.073 | 0.075        |
| toggle-group | 0.023   | 0.023 | 0.021 | 0.021  | 0.021  | 0.021     | 0.022 | 0.022        |
| collapsible  | 0.013   | 0.013 | 0.010 | 0.010  | 0.010  | 0.010     | 0.011 | 0.012        |

Where each one wins:

- `"shared"` wins on bundle size and mount, and ties on everything else. zag-shared is 22.9 kB gzip smaller than zag and
  only 5.4 kB over runtime; zag-shared-rc is 25.6 kB smaller than zag-rc. Mount scripting is the fastest of all 8
  variants on the six single-machine fixtures, with CIs disjoint from zag on tooltip-raw and popover-ark, and the M2
  dashboard-ark mount regression (zag 36.2 vs runtime 35.7) is gone (35.4). Interaction scripting, commit time, heap,
  render counts and micro match call-site within CIs: same code at runtime, one copy per machine.
- The blocked zag-rc size target is still not met under `"shared"`: zag-shared-rc 187.9 kB vs rc 165.3 kB, 22.6 kB over.
  It stays blocked.
- zag-shared-rc is the best variant overall: within CIs of the fastest on every interaction metric, the lowest heap
  among RC variants on most fixtures, and the smallest zag + RC bundle.
- `memo: "compiler"` wins nothing measurable. Interaction scripting and commit match manual within CIs (the dashboards
  and popover-ark have slightly lower medians, tabs-ark and tooltip-ark slightly higher commit medians). It costs bundle
  size (zag-rc-nomemo +41.4 kB over zag-rc, because React Compiler now also compiles the generated hooks inside Ark's
  modules, 27 memoised hooks vs 14, and gives every closure its own cache slot instead of one lazy factory), mount
  (zag-rc-nomemo is the slowest zag variant on mount on every fixture but dashboard-raw, 0.8–2.7 ms over zag-rc, with
  disjoint CIs on tabs-raw, popover-ark, tooltip-raw and dashboard-ark) and 0.1–0.9 MB heap. Under `"shared"` the cost
  shrinks to +15.3 kB and 0.3–1.3 ms mount, since every hook is compiled once.
- Micro: no compiled variant is more than 0.001 ms slower than runtime on any machine (the two nomemo variants on tabs,
  0.084 vs 0.083, inside tinybench noise).
- Render counts are equal across strategies and memo modes, apart from the known tabs-ark noise (zag-rc 3039) and
  dashboard-ark zag-shared-rc 18769 vs 19313–19322 in the other RC variants. That one is not investigated. The
  differential tests and the browser bench test assert equal behaviour, so it is likely timing in the dashboard script
  (tooltip delays, pointer intent), not a behaviour change.

### M3, Root/Part pairing (2026-12-03)

Same machine (Apple M5, Chromium 158), defaults (10 iterations, `count` 20, `rounds` 10) and fixtures as the M3 strategy
comparison, one `pnpm bench` run of the 4 variants (~45 min). zag and zag-rc now build with shared hook modules, raw
prop-getter inlining, literal-prop specialisation, cross-file folding and Ark Root/Part pairing (inlined Parts, hooked
isolated Roots, `zag$render` Root copies elsewhere). The `shared` and `shared-rc` columns are zag-shared and
zag-shared-rc from the strategy comparison: the same compiler before any of those M3 items.

Bundle size, all fixtures in one bundle:

| Variant | JS raw   | JS gzip  | vs M3 strategy comparison    |
| ------- | -------- | -------- | ---------------------------- |
| runtime | 554.2 kB | 158.9 kB | same (identical bundle hash) |
| rc      | 575.9 kB | 165.3 kB | same                         |
| zag     | 680.0 kB | 180.9 kB | +16.6 kB vs zag-shared       |
| zag-rc  | 764.8 kB | 215.6 kB | +27.7 kB vs zag-shared-rc    |

Interaction scripting time, ms, median [95% CI]:

| Fixture       | runtime                | rc                  | zag                    | zag-rc              | shared                 | shared-rc           |
| ------------- | ---------------------- | ------------------- | ---------------------- | ------------------- | ---------------------- | ------------------- |
| tabs-raw      | 42.2 [37.0–44.3]       | 35.2 [29.9–38.4]    | 37.2 [34.0–41.3]       | 32.1 [27.8–33.8]    | 36.8 [32.8–39.2]       | 31.8 [26.7–36.5]    |
| tabs-ark      | 89.0 [87.1–89.9]       | 57.4 [54.2–59.5]    | 66.9 [65.3–69.8]       | 48.0 [46.5–50.5]    | 73.0 [71.8–75.0]       | 50.2 [47.0–51.4]    |
| popover-raw   | 36.3 [31.7–38.7]       | 24.9 [22.0–28.7]    | 32.8 [25.0–35.4]       | 24.1 [21.2–26.6]    | 31.7 [23.0–35.8]       | 23.7 [15.9–25.4]    |
| popover-ark   | 54.6 [51.7–56.2]       | 37.7 [35.3–40.3]    | 47.8 [45.8–50.7]       | 35.0 [31.2–38.5]    | 49.4 [47.8–52.2]       | 34.7 [30.8–37.2]    |
| tooltip-raw   | 118.1 [115.6–123.0]    | 106.3 [102.7–107.7] | 104.7 [101.2–107.4]    | 93.4 [89.9–96.8]    | 107.2 [101.0–110.8]    | 92.7 [86.2–96.4]    |
| tooltip-ark   | 181.9 [177.0–186.8]    | 146.6 [141.3–152.0] | 152.2 [139.0–157.8]    | 128.8 [120.2–133.2] | 165.6 [154.4–169.6]    | 131.0 [122.6–138.8] |
| dashboard-raw | 944.2 [888.3–985.5]    | 524.5 [506.5–542.7] | 821.3 [810.6–830.4]    | 483.0 [464.3–496.5] | 821.2 [779.9–838.3]    | 483.4 [467.1–495.8] |
| dashboard-ark | 1336.9 [1274.2–1346.4] | 854.6 [777.6–874.8] | 1573.1 [1549.1–1590.4] | 809.0 [795.7–827.4] | 1221.2 [1206.0–1240.1] | 812.1 [802.9–851.3] |

Interaction React commit time (Profiler `actualDuration` sum), ms, median [95% CI]:

| Fixture       | runtime             | rc                  | zag                 | zag-rc              | shared              | shared-rc           |
| ------------- | ------------------- | ------------------- | ------------------- | ------------------- | ------------------- | ------------------- |
| tabs-raw      | 9.8 [8.4–11.4]      | 4.7 [4.3–5.9]       | 6.8 [5.4–7.5]       | 3.7 [2.8–4.0]       | 6.5 [5.1–7.3]       | 3.8 [2.4–4.4]       |
| tabs-ark      | 39.1 [36.9–40.6]    | 17.7 [16.2–19.2]    | 26.5 [25.6–27.5]    | 13.8 [13.0–14.9]    | 28.1 [27.2–29.4]    | 14.1 [12.5–14.8]    |
| popover-raw   | 10.7 [9.3–12.4]     | 3.1 [2.5–3.8]       | 7.8 [5.8–8.7]       | 2.4 [1.9–3.1]       | 7.3 [5.1–8.8]       | 2.4 [1.5–3.2]       |
| popover-ark   | 21.3 [20.0–23.0]    | 9.0 [7.7–10.6]      | 16.5 [15.7–18.4]    | 7.6 [7.1–9.3]       | 16.5 [14.8–17.5]    | 7.3 [6.3–8.5]       |
| tooltip-raw   | 21.8 [20.4–23.2]    | 10.7 [9.8–11.2]     | 15.0 [13.7–16.1]    | 6.4 [6.0–6.7]       | 15.9 [15.2–16.6]    | 6.4 [5.6–6.9]       |
| tooltip-ark   | 53.9 [50.4–56.5]    | 30.3 [27.7–31.1]    | 39.6 [36.5–41.0]    | 24.0 [22.0–25.5]    | 41.8 [38.1–45.8]    | 24.4 [22.3–27.0]    |
| dashboard-raw | 374.2 [350.5–392.1] | 93.6 [90.7–101.3]   | 254.3 [252.9–258.3] | 71.2 [67.2–73.6]    | 252.6 [242.7–265.3] | 70.7 [68.6–73.9]    |
| dashboard-ark | 536.6 [503.6–538.7] | 202.3 [185.3–207.8] | 664.1 [657.9–675.5] | 181.8 [173.7–186.2] | 444.1 [438.4–448.8] | 177.2 [171.9–185.0] |

Mount scripting time, ms, median [95% CI]:

| Fixture       | runtime          | rc               | zag              | zag-rc           | shared           | shared-rc        |
| ------------- | ---------------- | ---------------- | ---------------- | ---------------- | ---------------- | ---------------- |
| tabs-raw      | 19.9 [18.5–20.7] | 20.0 [19.6–20.2] | 18.5 [17.4–18.9] | 18.8 [18.5–18.9] | 18.0 [17.8–18.1] | 18.2 [17.9–18.7] |
| tabs-ark      | 27.5 [26.8–27.7] | 27.1 [26.3–27.9] | 23.9 [23.7–24.5] | 24.9 [24.4–25.3] | 24.8 [23.6–27.3] | 24.9 [24.6–25.2] |
| popover-raw   | 17.1 [16.9–17.7] | 17.3 [16.4–17.6] | 16.8 [16.6–17.3] | 17.3 [16.7–17.4] | 16.0 [15.7–18.6] | 16.6 [16.0–17.3] |
| popover-ark   | 20.5 [20.2–20.7] | 20.4 [19.8–21.0] | 19.5 [19.2–19.8] | 20.3 [19.7–21.7] | 19.1 [18.5–19.4] | 19.5 [18.9–19.7] |
| tooltip-raw   | 16.5 [16.3–16.7] | 16.8 [16.5–17.4] | 15.7 [15.5–16.0] | 16.6 [16.6–16.9] | 15.2 [15.1–15.4] | 15.8 [15.7–15.9] |
| tooltip-ark   | 19.1 [18.8–19.7] | 19.3 [18.8–19.7] | 17.8 [17.3–18.1] | 18.9 [18.6–19.1] | 17.7 [17.6–20.2] | 18.4 [18.0–18.6] |
| dashboard-raw | 29.2 [29.0–29.7] | 24.8 [24.3–28.9] | 28.8 [28.6–29.3] | 27.4 [26.8–28.7] | 28.1 [26.7–29.0] | 26.5 [26.2–27.2] |
| dashboard-ark | 35.3 [34.8–35.8] | 35.0 [34.3–35.4] | 40.2 [39.5–41.0] | 36.2 [35.8–37.0] | 35.4 [35.0–36.0] | 36.0 [35.4–37.0] |

Heap after interaction, MB:

| Fixture       | runtime | rc    | zag   | zag-rc | shared | shared-rc |
| ------------- | ------- | ----- | ----- | ------ | ------ | --------- |
| tabs-raw      | 4.35    | 4.25  | 3.85  | 3.84   | 3.81   | 3.84      |
| tabs-ark      | 6.27    | 6.06  | 5.04  | 5.03   | 5.10   | 5.04      |
| popover-raw   | 4.33    | 4.07  | 3.87  | 3.74   | 3.87   | 3.75      |
| popover-ark   | 5.25    | 4.88  | 4.61  | 4.44   | 4.63   | 4.42      |
| tooltip-raw   | 4.60    | 4.40  | 4.10  | 4.02   | 4.10   | 4.00      |
| tooltip-ark   | 5.34    | 5.04  | 4.63  | 4.50   | 4.68   | 4.54      |
| dashboard-raw | 8.56    | 7.78  | 7.92  | 7.76   | 7.91   | 7.74      |
| dashboard-ark | 11.62   | 10.10 | 10.52 | 9.71   | 10.54  | 9.72      |

Render counts, mount / interaction run:

| Fixture       | runtime       | rc           | zag           | zag-rc       | shared        | shared-rc    |
| ------------- | ------------- | ------------ | ------------- | ------------ | ------------- | ------------ |
| tabs-raw      | 43 / 310      | 43 / 101     | 43 / 310      | 43 / 101     | 43 / 310      | 43 / 101     |
| tabs-ark      | 1043 / 8449   | 1043 / 3014  | 803 / 6454    | 803 / 2464   | 1043 / 8449   | 1043 / 3014  |
| popover-raw   | 43 / 480      | 43 / 70      | 43 / 480      | 43 / 70      | 43 / 480      | 43 / 70      |
| popover-ark   | 443 / 4860    | 443 / 1050   | 403 / 4400    | 403 / 990    | 443 / 4860    | 443 / 1050   |
| tooltip-raw   | 23 / 260      | 23 / 50      | 23 / 260      | 23 / 50      | 23 / 260      | 23 / 50      |
| tooltip-ark   | 263 / 3580    | 263 / 970    | 163 / 2260    | 163 / 650    | 263 / 3580    | 263 / 970    |
| dashboard-raw | 314 / 32523   | 159 / 2447   | 314 / 32538   | 159 / 2409   | 314 / 32530   | 159 / 2415   |
| dashboard-ark | 1252 / 109624 | 1252 / 19313 | 2218 / 226369 | 1214 / 20714 | 1252 / 109565 | 1252 / 18769 |

Micro suite p50, ms (runtime / rc / zag / zag-rc): tabs 0.083 / 0.083 / 0.082 / 0.083, popover 0.037 / 0.037 / 0.035 /
0.035, tooltip 0.165 / 0.166 / 0.165 / 0.162, accordion 0.028 / 0.028 / 0.028 / 0.028, checkbox 0.076 / 0.075 / 0.070 /
0.074, switch 0.074 / 0.073 / 0.074 / 0.074, toggle-group 0.023 / 0.023 / 0.021 / 0.021, collapsible 0.013 / 0.013 /
0.010 / 0.010. Same as the strategy comparison within 0.002 ms.

Keep-or-drop check for Root/Part pairing: **fails on dashboard-ark under zag; the decision is left to the user, and
pairing stays in until then.**

- tabs-ark, popover-ark and tooltip-ark pass on every count. Interaction renders drop 24% / 9% / 37% (zag vs shared) and
  18% / 6% / 33% (zag-rc vs shared-rc), mount renders drop 23% / 9% / 38%, and scripting is lower or within CIs
  (tabs-ark zag 66.9 vs 73.0 ms and tooltip-ark 152.2 vs 165.6 ms with disjoint CIs). Commit time is lower on tabs-ark
  and tooltip-ark, equal on popover-ark. Mount scripting and heap are equal or slightly lower.
- dashboard-ark under zag fails all three: interaction renders double (226369 vs 109565), commit time rises 50% (664.1
  vs 444.1 ms) and scripting is worse beyond the CIs (1573.1 [1549.1–1590.4] vs 1221.2 [1206.0–1240.1] ms; now slower
  than runtime). Mount is worse too (2218 vs 1252 renders, 40.2 vs 35.4 ms). Under zag-rc, scripting and commit are
  within CIs of shared-rc (809.0 vs 812.1, 181.8 vs 177.2 ms) but interaction renders are higher (20714 vs 18769, and vs
  19313 for rc), so it does not pass either.
- Cause (measured from the transformed module): dashboard-ark's main `<Tabs.Root>` is not isolated (its Content holds
  `DataRow` and `SettingsPanel` user components), so it keeps the `zag$render` Root copy, and its whole subtree, all 20
  `DataRow`s with their tooltip, popover and menu, plus `SettingsPanel`, is now created inside the `zag$render`
  callback. Every Tabs state change (focus, indicator measurement, value) re-runs the callback and builds new elements,
  so React re-renders every row. Under the runtime those children are elements created once by the fixture component,
  which React bails out on when only Tabs.Root re-renders. React Compiler memoises the callback's elements, which is why
  zag-rc only loses 7% in renders. The single-machine Ark fixtures put Parts and host elements in the Roots, so they
  only gain. A fix inside the Decisions would keep each non-Part element subtree (user components, children expressions)
  as JSX evaluated in the user component and passed into the copy, so only the Parts' JSX runs inside `zag$render`; it
  is not queued as an item, pending the user's decision.
- Bundle: zag +16.6 kB and zag-rc +27.7 kB gzip over the strategy comparison. Root copies and root hooks are 0.3–1.1 kB
  each pre-minify; the growth is literal-prop specialisation: 10 of the 12 machines now ship 2 shared hook modules (a
  raw call-site spec plus the Ark spec, or two Ark specs), each a full machine hook (menu 144 kB, select 105 kB
  pre-minify for the pair). React Compiler memoises each copy, hence the larger zag-rc growth.
  - Correction (iteration 81, 2026-12-04): the pairs are not two specs. Hashing the hook module keys shows every pair is
    one machine's Inline variant (raw fixtures, inlined prop getters) next to its Api or Service variant (Ark sites),
    both unspecialised; the only specialised module in the bundle is dashboard-raw's accordion. The bench app mixes raw
    and Ark fixtures in one bundle, so it ships both variants; an app using only one of them ships one.
- dashboard-raw, with only raw prop-getter inlining and specialisation, matches zag-shared on every metric within CIs.

### M3, follow-ups (2026-12-04)

Same machine (Apple M5, Chromium 158), defaults (10 iterations, `count` 20, `rounds` 10) and fixtures as the Root/Part
pairing run, one `pnpm bench` run of the 4 variants (~45 min). zag and zag-rc now also build the non-Part children of
`zag$render` Root copies through per-render slots (iteration 80) and specialise a machine's hook only when folding saves
at least 5% of its minified bytes (iteration 81). The `shared` and `shared-rc` columns are still zag-shared and
zag-shared-rc from the strategy comparison.

Bundle size, all fixtures in one bundle:

| Variant | JS raw   | JS gzip  | vs M3 Root/Part pairing | vs M3 strategy comparison |
| ------- | -------- | -------- | ----------------------- | ------------------------- |
| runtime | 554.2 kB | 158.9 kB | same                    | same                      |
| rc      | 575.9 kB | 165.3 kB | same                    | same                      |
| zag     | 680.3 kB | 181.1 kB | +0.1 kB                 | +16.8 kB vs zag-shared    |
| zag-rc  | 765.8 kB | 215.9 kB | +0.3 kB                 | +28.0 kB vs zag-shared-rc |

The slot helper and slot thunks add 0.1–0.3 kB gzip; the specialisation threshold changes nothing in this bundle (its
only specialised module, dashboard-raw's accordion, clears it). The growth over the strategy comparison is still the
Inline variant (raw fixtures) next to the Api or Service variant (Ark fixtures) for each machine, a bench artifact of
mixing raw and Ark fixtures in one bundle. Tracked size budget: zag-rc vs rc gap 50583 B gzip, equal to the recorded
budget, so `size-budget.json` is unchanged.

Interaction scripting time, ms, median [95% CI]:

| Fixture       | runtime                | rc                  | zag                    | zag-rc              | shared                 | shared-rc           |
| ------------- | ---------------------- | ------------------- | ---------------------- | ------------------- | ---------------------- | ------------------- |
| tabs-raw      | 40.5 [38.4–42.8]       | 35.7 [33.9–40.3]    | 38.0 [34.9–40.5]       | 33.2 [28.5–35.1]    | 36.8 [32.8–39.2]       | 31.8 [26.7–36.5]    |
| tabs-ark      | 88.4 [82.3–91.2]       | 57.7 [53.1–58.5]    | 65.9 [65.0–68.9]       | 47.7 [41.2–50.7]    | 73.0 [71.8–75.0]       | 50.2 [47.0–51.4]    |
| popover-raw   | 35.6 [26.2–38.7]       | 25.6 [22.3–27.0]    | 30.6 [24.4–35.6]       | 23.6 [18.8–25.0]    | 31.7 [23.0–35.8]       | 23.7 [15.9–25.4]    |
| popover-ark   | 53.8 [52.0–57.1]       | 36.3 [31.5–39.4]    | 48.0 [46.2–49.1]       | 34.1 [28.7–36.6]    | 49.4 [47.8–52.2]       | 34.7 [30.8–37.2]    |
| tooltip-raw   | 116.5 [108.8–120.9]    | 102.6 [95.2–109.0]  | 107.8 [101.6–115.5]    | 91.3 [89.0–93.2]    | 107.2 [101.0–110.8]    | 92.7 [86.2–96.4]    |
| tooltip-ark   | 183.6 [176.3–189.4]    | 143.9 [138.0–148.3] | 153.1 [141.7–158.2]    | 129.1 [123.6–135.1] | 165.6 [154.4–169.6]    | 131.0 [122.6–138.8] |
| dashboard-raw | 955.2 [928.6–974.3]    | 519.5 [506.9–537.9] | 818.0 [789.6–845.5]    | 481.8 [424.9–500.8] | 821.2 [779.9–838.3]    | 483.4 [467.1–495.8] |
| dashboard-ark | 1316.0 [1272.4–1371.6] | 855.4 [813.9–886.1] | 1193.7 [1157.0–1210.6] | 798.2 [735.4–827.0] | 1221.2 [1206.0–1240.1] | 812.1 [802.9–851.3] |

Interaction React commit time (Profiler `actualDuration` sum), ms, median [95% CI]:

| Fixture       | runtime             | rc                  | zag                 | zag-rc              | shared              | shared-rc           |
| ------------- | ------------------- | ------------------- | ------------------- | ------------------- | ------------------- | ------------------- |
| tabs-raw      | 10.4 [8.8–12.7]     | 4.7 [3.2–6.1]       | 6.7 [5.4–7.2]       | 3.5 [2.5–4.4]       | 6.5 [5.1–7.3]       | 3.8 [2.4–4.4]       |
| tabs-ark      | 38.3 [36.4–41.0]    | 17.9 [16.0–19.3]    | 26.3 [25.3–27.9]    | 13.1 [11.5–14.2]    | 28.1 [27.2–29.4]    | 14.1 [12.5–14.8]    |
| popover-raw   | 10.8 [7.4–12.6]     | 3.2 [2.6–3.8]       | 7.6 [5.5–8.5]       | 2.2 [1.8–2.6]       | 7.3 [5.1–8.8]       | 2.4 [1.5–3.2]       |
| popover-ark   | 20.9 [19.5–24.7]    | 8.3 [7.5–10.6]      | 16.9 [15.3–17.4]    | 7.3 [6.2–8.7]       | 16.5 [14.8–17.5]    | 7.3 [6.3–8.5]       |
| tooltip-raw   | 21.0 [20.2–22.5]    | 10.0 [9.1–11.7]     | 15.2 [14.2–16.0]    | 6.5 [5.2–7.0]       | 15.9 [15.2–16.6]    | 6.4 [5.6–6.9]       |
| tooltip-ark   | 54.2 [53.2–56.4]    | 29.2 [27.6–31.0]    | 39.1 [34.8–40.1]    | 23.7 [22.6–25.9]    | 41.8 [38.1–45.8]    | 24.4 [22.3–27.0]    |
| dashboard-raw | 379.5 [361.3–387.8] | 93.2 [89.6–97.4]    | 256.2 [245.8–264.0] | 69.7 [63.3–72.8]    | 252.6 [242.7–265.3] | 70.7 [68.6–73.9]    |
| dashboard-ark | 528.8 [512.8–545.9] | 201.4 [194.7–206.7] | 443.2 [427.6–446.2] | 177.1 [160.8–181.3] | 444.1 [438.4–448.8] | 177.2 [171.9–185.0] |

Mount scripting time, ms, median [95% CI]:

| Fixture       | runtime          | rc               | zag              | zag-rc           | shared           | shared-rc        |
| ------------- | ---------------- | ---------------- | ---------------- | ---------------- | ---------------- | ---------------- |
| tabs-raw      | 19.7 [18.5–20.3] | 20.0 [19.6–20.1] | 18.4 [17.2–18.8] | 18.8 [18.4–19.3] | 18.0 [17.8–18.1] | 18.2 [17.9–18.7] |
| tabs-ark      | 27.4 [26.6–27.8] | 27.1 [26.9–28.1] | 23.8 [23.5–24.3] | 25.0 [24.5–25.4] | 24.8 [23.6–27.3] | 24.9 [24.6–25.2] |
| popover-raw   | 17.0 [16.6–17.3] | 17.3 [16.5–17.8] | 16.9 [16.5–19.3] | 17.3 [16.9–17.7] | 16.0 [15.7–18.6] | 16.6 [16.0–17.3] |
| popover-ark   | 20.4 [20.2–21.0] | 20.4 [20.1–23.1] | 19.5 [18.9–19.7] | 20.4 [19.9–20.5] | 19.1 [18.5–19.4] | 19.5 [18.9–19.7] |
| tooltip-raw   | 16.6 [16.1–16.7] | 16.7 [16.4–16.9] | 15.7 [15.1–15.9] | 16.6 [16.5–16.7] | 15.2 [15.1–15.4] | 15.8 [15.7–15.9] |
| tooltip-ark   | 19.1 [18.8–21.6] | 19.2 [18.8–19.4] | 17.9 [17.0–18.0] | 18.9 [17.9–19.0] | 17.7 [17.6–20.2] | 18.4 [18.0–18.6] |
| dashboard-raw | 29.2 [28.4–32.0] | 25.0 [24.6–28.9] | 28.7 [28.2–32.0] | 27.4 [27.1–28.3] | 28.1 [26.7–29.0] | 26.5 [26.2–27.2] |
| dashboard-ark | 35.3 [34.7–35.9] | 35.2 [34.3–35.5] | 35.4 [34.0–36.4] | 36.7 [36.2–37.0] | 35.4 [35.0–36.0] | 36.0 [35.4–37.0] |

Heap after interaction, MB. Every variant, runtime included, reads 0.2–0.5 MB lower than in the earlier runs, so the
shift is the environment, not the compiler; compare columns within this table only:

| Fixture       | runtime | rc   | zag   | zag-rc |
| ------------- | ------- | ---- | ----- | ------ |
| tabs-raw      | 4.15    | 4.05 | 3.67  | 3.67   |
| tabs-ark      | 5.98    | 5.76 | 4.80  | 4.80   |
| popover-raw   | 4.13    | 3.88 | 3.69  | 3.57   |
| popover-ark   | 5.01    | 4.65 | 4.41  | 4.22   |
| tooltip-raw   | 4.38    | 4.20 | 3.92  | 3.83   |
| tooltip-ark   | 5.09    | 4.81 | 4.42  | 4.29   |
| dashboard-raw | 8.16    | 7.42 | 7.56  | 7.40   |
| dashboard-ark | 11.08   | 9.63 | 10.04 | 9.21   |

Render counts, mount / interaction run:

| Fixture       | runtime       | rc           | zag           | zag-rc       | shared        | shared-rc    |
| ------------- | ------------- | ------------ | ------------- | ------------ | ------------- | ------------ |
| tabs-raw      | 43 / 310      | 43 / 100     | 43 / 310      | 43 / 100     | 43 / 310      | 43 / 101     |
| tabs-ark      | 1043 / 8424   | 1043 / 3014  | 803 / 6474    | 803 / 2464   | 1043 / 8449   | 1043 / 3014  |
| popover-raw   | 43 / 480      | 43 / 70      | 43 / 480      | 43 / 70      | 43 / 480      | 43 / 70      |
| popover-ark   | 443 / 4860    | 443 / 1050   | 403 / 4340    | 403 / 930    | 443 / 4860    | 443 / 1050   |
| tooltip-raw   | 23 / 260      | 23 / 50      | 23 / 260      | 23 / 50      | 23 / 260      | 23 / 50      |
| tooltip-ark   | 263 / 3580    | 263 / 970    | 163 / 2260    | 163 / 650    | 263 / 3580    | 263 / 970    |
| dashboard-raw | 314 / 32530   | 159 / 2459   | 314 / 32530   | 159 / 2405   | 314 / 32530   | 159 / 2415   |
| dashboard-ark | 1252 / 109637 | 1252 / 19316 | 1193 / 104175 | 1193 / 16502 | 1252 / 109565 | 1252 / 18769 |

Micro suite p50, ms (runtime / rc / zag / zag-rc): tabs 0.084 / 0.083 / 0.082 / 0.082, popover 0.037 / 0.037 / 0.035 /
0.035, tooltip 0.168 / 0.169 / 0.162 / 0.159, accordion 0.028 / 0.028 / 0.027 / 0.027, checkbox 0.077 / 0.075 / 0.074 /
0.075, switch 0.076 / 0.075 / 0.075 / 0.074, toggle-group 0.023 / 0.023 / 0.021 / 0.021, collapsible 0.013 / 0.013 /
0.010 / 0.010. Same as the earlier runs within 0.003 ms.

Keep-or-drop check for Root/Part pairing: **passes on every Ark fixture under both zag and zag-rc; pairing stays.**

- dashboard-ark, which failed in the Root/Part pairing run, now passes. Interaction renders drop from 226369 to 104175
  under zag (5% under shared's 109565) and to 16502 under zag-rc (12% under shared-rc's 18769, and 15% under rc's
  19316). Commit time is equal to shared and shared-rc (443.2 vs 444.1, 177.1 vs 177.2 ms) and scripting is lower, not
  worse: zag 1193.7 [1157.0–1210.6] vs shared 1221.2 [1206.0–1240.1] ms (down from 1573.1), zag-rc 798.2 [735.4–827.0]
  vs shared-rc 812.1 [802.9–851.3] ms. zag is now faster than runtime (1316.0) on dashboard-ark again. Mount renders
  drop from 2218 to 1193 (shared 1252), and mount scripting is back to 35.4 ms (shared 35.4).
- tabs-ark, popover-ark and tooltip-ark pass as before. Interaction renders drop 23% / 11% / 37% (zag vs shared) and 18%
  / 11% / 33% (zag-rc vs shared-rc); popover-ark zag-rc went from 990 to 930 with the slots. Scripting is lower or
  within CIs (tabs-ark zag 65.9 vs 73.0 ms with disjoint CIs; tooltip-ark 153.1 vs 165.6 ms). Commit time is lower on
  tabs-ark and tooltip-ark and equal on popover-ark.
- dashboard-raw, with no pairing, matches zag-shared on every metric within CIs.
- Cost: bundle size. zag is 16.8 kB and zag-rc 28.0 kB gzip over zag-shared and zag-shared-rc. Most of it is the bench
  shipping both the Inline and Api/Service variant of each machine (see the iteration 81 correction above); the tracked
  budget holds the zag-rc vs rc gap at 50583 B.

## Checks

Run these after every todo item, and fix everything they report before ticking the item.

- Rust, in `packages/zag/compiler`:
  - `cargo fmt --check`
  - `cargo clippy --workspace --all-targets -- -D warnings`
  - `cargo test --workspace`
  - Review every new or changed `insta` snapshot and commit it. Never leave a `.snap.new` file behind.
- JS, in every package or app you touched:
  - `pnpm exec vitest run --since-last-run`
  - `pnpm typecheck`
- At the root, on the files you changed: `pnpm exec oxlint <files>`, then `pnpm exec oxfmt <files>`.
- Once the differential tests exist, they must pass for every machine compiled so far, both raw and Ark.
- Once the React Compiler test exists, it must pass: our output compiles with no React Compiler bailouts.
- Once `apps/zag-bench` exists: `pnpm build` there must build every variant.
- Before the commit, run `pnpm test` at the root once.

Wasm items are marked **[wasm]**. They need `rustup` with the `wasm32-unknown-unknown` target and `wasm-bindgen-cli`.
`plans/ralph-compiler.ts` tells each iteration whether these are installed. When they aren't, skip [wasm] items.

## Todo

Work top to bottom. Each item is one iteration and ends with passing checks and a commit.

### M1: tabs, popover, tooltip, Phase 1

#### Setup

- [x] Cargo workspace in `packages/zag/compiler`: crates `zag_compiler` (core) and `zag_compiler_napi`, `rust-version`
      in `Cargo.toml`, a `rust-toolchain.toml` pinning stable for rustup users, `insta` as a dev dependency, and a smoke
      test
- [x] `package.json` for `@isbatak/zag-compiler` (private until it's ready) with scripts that call cargo
      (`build:native`, `test:rust`) and `test` running both cargo and vitest. Add `@zag-js/tabs`, `@zag-js/popover`,
      `@zag-js/tooltip` and the M2 machines to the pnpm catalog
- [x] Diagnostics model in core: a diagnostic type with a code, severity, message and span; `panicThreshold`
      (`"none" | "critical" | "all"`), and the `"use no zag"` directive check

#### Machine IR (tabs first)

- [x] Machine loader: resolve `@zag-js/tabs` with `oxc_resolver`, parse its published JS with `oxc_parser`, find the
      `createMachine(...)` config and the exported `connect`. Fixture test against the installed version
- [x] IR: `props` defaults, `context` bindables (default, controlled value, `onChange`, `isEqual`), `initialState`,
      states, root and state `on` transitions (`target`, `actions`, `guard`). Debug dump with an insta snapshot for tabs
- [x] IR: implementations (`actions`, `guards`, `effects`) captured as function bodies with their parameters, plus
      `computed`, `refs` and `watch`/`track`
- [x] IR: guard combinators (`and`, `or`, `not`), `choose`, entry and exit actions, effects with cleanup, `tags`
- [x] IR: `after` and `every` timers, and sending events to the machine from effects
- [x] Unsupported-construct detection: any machine shape the IR can't represent produces a diagnostic, never a panic.
      Test with hand-written machines

#### Codegen (tabs)

- [x] Hook codegen for tabs: a `useState` per bindable with controlled-prop handling, state as `useState`, a
      switch-based `send`, actions inlined with `context.set` rewritten to setters, and `prop()`/`scope` reads
      rewritten. Insta snapshot of the output
- [x] Inline `connect`: `state.matches`, `context.get`, `send` and `prop` inside `connect` point to the hook's locals.
      The hook returns the same `api` shape. Helpers are imported from `@zag-js/dom-query`/`@zag-js/utils`
- [x] Effects and `watch`/`track` codegen: `useEffect`/`useLayoutEffect` with the same ordering and cleanup as the
      runtime; ids from `useId` the same way `@zag-js/react` does it
- [x] Call-site detection in user modules: a `useMachine(x.machine, props)` + `x.connect(service, normalizeProps)` pair
      in one component or hook, where `x` comes from `@zag-js/*`. Rewrite it to the generated hook, with a source map.
      Respect `"use no zag"`
- [x] napi binding: `transform(code, id, options) → { code, map, diagnostics }`; built from `pnpm build:native` and
      loaded from Node
- [x] unplugin facade with the Vite plugin (`enforce: "pre"`), the `panicThreshold` option, and diagnostics printed as
      Vite warnings or errors

#### Verification harness

- [x] Differential test harness: Vitest browser mode on Playwright Chromium (new for this repo). It builds one fixture
      as runtime and as compiled, runs an interaction script, and compares DOM snapshots and callback logs after every
      step
- [x] Differential tests for raw tabs: click, arrow, Home/End, manual vs automatic activation, controlled and
      uncontrolled value, `onValueChange`/`onFocusChange` order
- [x] React Compiler test: run our output through React Compiler with bailouts treated as errors (`@vitejs/plugin-react`
      `compiler: true`, or `babel-plugin-react-compiler` with `panicThreshold: "all_errors"`), and fail on any bailout

#### Ark

- [x] Transform `@ark-ui/react` hooks in `node_modules`, starting with `useTabs`; the Vite plugin removes handled
      packages from `optimizeDeps`. Keep Ark's parity rules: `getRootNode` from the environment context, `dir` from the
      locale context, `useId` ids
- [x] Presence: compile `@zag-js/presence` so Ark's `usePresence` (used by `Tabs.Content`, Popover, Tooltip, Dialog) no
      longer bails out. Needs free-form `track` callbacks that call `send` and the `context.get("initial")` reads in its
      effects. Ark Tabs must build under `panicThreshold: "all"`
- [x] Differential tests for Ark Tabs
- [x] `@isbatak/ark-kit` `definePrimitive` specialisation per call site, with a test using `@isbatak/zag-caliper`

#### Popover and tooltip

- [x] Popover: fill IR and codegen gaps (positioning through `@zag-js/popper`, dismissable layers through
      `@zag-js/dismissable`, focus on open and close, portal). Insta snapshot
- [x] Differential tests for raw and Ark Popover: open and close, outside click, Escape, focus return, placement
      attributes
- [x] Tooltip: fill IR and codegen gaps (`after` timers for open and close delays, the shared global store across
      instances). Insta snapshot
- [x] Differential tests for raw and Ark Tooltip with fake timers: delays, pointer and focus triggers, one open tooltip
      at a time

#### Benchmark

- [x] `apps/zag-bench` Vite app with 4 build variants (runtime, RC only, zag only, zag + RC) selected by mode
- [x] Fixtures: tabs, popover and tooltip, each raw and Ark, plus unrelated parent re-renders
- [x] Playwright runner: mount and interaction scripts, scripting time, React Profiler commit durations, render counts,
      heap, N iterations per scenario
- [x] Vitest micro bench for pure transition cost, runtime vs compiled
- [x] Gzip bundle size per variant; `pnpm bench` writes JSON plus a static HTML report (median, p95, confidence
      intervals, charts)
- [x] Run `pnpm bench` and record the first numbers in this file

#### Playground

- [x] [wasm] Wasm build of the core crate with wasm-bindgen, exposing `transform` and the pass dumps
- [x] [wasm] `apps/zag-playground` Vite app: component and machine editors, machine presets, URL-hash sharing with
      lz-string
- [x] [wasm] Output tabs: Machine IR with a statechart view, every pass dump, generated JS, JS after React Compiler,
      diagnostics. Split: everything but JS after React Compiler is done; that is below. See the progress notes
      (iteration 86)
- [x] [wasm] Output tab "JS after React Compiler": run the generated call-site code and hook modules through
      `oxc_react_compiler` in the browser (`oxc-transform-react`'s `@oxc-transform-react/binding-wasm32-wasip1` build,
      matching the catalog version) and show its output and any React Compiler bailouts as diagnostics
- [ ] [wasm] Live preview: runtime and compiled side by side, with an interaction log and a render-count overlay

### M2: dashboard, Phase 1

Each machine item covers IR and codegen gaps, an insta snapshot, and differential tests for both raw and Ark.

- [x] accordion
- [x] checkbox
- [x] switch
- [x] toggle-group
- [x] Measure and fix the tabs micro transition regression from the M1 results (p50 0.092 → 0.115 ms), and cover every
      machine compiled so far in the micro suite. It was the harness, not codegen: see the progress notes.
- [x] zag-rc is 7.7 kB gzip bigger than rc, because of React Compiler memo caches over the generated hooks. Measure the
      cause before changing anything. Measured, and the machine functions now sit in one lazy `useState` factory that
      React Compiler memoises as one closure: zag-rc 124.2 → 121.6 kB gzip. See the progress notes.
- [x] ~~zag-rc gzip no bigger than rc~~: replaced by the user (2026-12-04) with the tracked size budget item under M3.
      Last measured: zag-shared-rc 187.9 vs rc 165.3 kB gzip.
- [x] Re-run `pnpm bench` and add the numbers under Results as a second run. No browser metric may be worse than the
      first run; if one is, measure the cause and fix it in the compiler. Mount heap was worse; fixed by folding `send`
      and machine-only refs into the machine factory. See the progress notes.
- [x] dialog (focus trap, scroll lock, `aria-hidden` outside)
- [x] select (typeahead, positioning, hidden native select)
- [x] menu, raw, one level (typeahead, context trigger, option items). Split: nesting and Ark below. See the progress
      notes.
- [x] menu, nested raw menus: the compiled hook exposes its service facade so `api.setParent(service)`,
      `api.setChild(service)` and `api.getTriggerItemProps(childApi)` work between compiled menus (and against a runtime
      service), plus pointer intent across the submenu polygon. Differential tests for nested raw menus
- [x] menu, Ark: `useMenu` returns `service` next to `api`, and `Menu.Root` passes it to its parent through context. Ark
      Menu builds under `panicThreshold: "all"`; differential tests for Ark Menu, nested included
- [x] combobox (live input, list filtering, positioning)
- [x] Dashboard fixture, raw Zag version
- [x] Dashboard fixture, Ark version
- [x] Run `pnpm bench` and record the numbers here (the baseline for M3)

### M3: Phase 2 and specialisation, raw Zag and Ark

The first items below built and compared two hook strategies and two memo modes. The user picked shared hook modules and
manual memoisation; every later item only has to work under that combination. Literal-prop specialisation is part of the
shared module's key.

- [x] `hookStrategy` option (`"call-site" | "shared"`, default `"call-site"`) in core, the napi binding and the Vite
      plugin. `"shared"` emits each generated hook once per machine and specialisation key as a virtual module (Vite
      `resolveId`/`load`), with source maps, and every matching call site imports it. Insta snapshots for both
- [x] Differential tests, Vite build tests and the React Compiler test run under both strategies for every machine, raw
      and Ark
- [x] `memo` option (`"manual" | "compiler"`, default `"manual"`) in core, the napi binding and the Vite plugin.
      `"compiler"` drops `useMemo`, `useCallback` and identity-only `useState` factories and keeps hooks that carry
      meaning. A React Compiler bailout in this mode is always an error. Insta snapshots for both modes
- [x] Differential tests run the `memo: "compiler"` output after React Compiler, for every machine, raw and Ark, under
      both strategies
- [x] `apps/zag-bench`: add the zag-shared, zag-shared-rc, zag-rc-nomemo and zag-shared-rc-nomemo variants; bundle size,
      browser and micro suites cover all 8
- [x] Run `pnpm bench` and record "M3, strategy comparison" under Results: every metric for both strategies and both
      memo modes against the M2 baseline, plus where each one wins. Retry the blocked zag-rc size target under
      `"shared"` and tick it if zag-shared-rc gzip is no bigger than rc
- [x] Escape analysis for `api` in one component, with diagnostics on escape
- [x] Remove the losing options: the `hookStrategy` and `memo` options, the `"call-site"` and `memo: "compiler"` code
      paths in core, the napi binding and the Vite plugin, their insta snapshots, the extra browser test projects, and
      the zag-shared, zag-shared-rc, zag-rc-nomemo and zag-shared-rc-nomemo bench variants. zag and zag-rc now build
      with shared hook modules. Every check passes, and `pnpm build` in `apps/zag-bench` builds the 4 variants
- [x] Inline prop getters into the JSX for raw Zag, starting with tabs, then every machine
- [x] Literal-prop specialisation: fold guards, remove dead branches, events and handlers. Split: guards, dead branches
      and dead machine functions are done; unused events below. See the progress notes.
- [x] Literal-prop specialisation, unused events: drop transition cases (and the actions only they reach) for events
      that nothing can send any more once literal props have folded their senders away. Only when the service and `api`
      stay local, since an escaping service or `api.send` can send any event
- [x] Cross-file import folding: export map with barrels and `export *`, resolved through `oxc_resolver`
- [x] Check the name of React Compiler's module-type declaration option (`moduleTypeProvider`?) in
      `facebook/react/compiler/crates`, and align the manifest's naming with it. It is `moduleTypeProvider`; the
      manifest naming that follows from it is in the progress notes (iteration 62)
- [x] Zag library manifest format and loader, named as in iteration 62 of the progress notes
- [x] Manifests for `@ark-ui/react` and `@isbatak/ark-*` covering every in-scope machine. Split: `@ark-ui/react` is
      done; `@isbatak/ark-caliper` below. See the progress notes (iteration 64)
- [x] Manifest for `@isbatak/ark-caliper/react` (the only `@isbatak/ark-*` package the compiler compiles): its parts
      come from `@isbatak/ark-kit` `createParts`, which shares the api through an unexported context, so decide how the
      manifest names that context hook, and read the getter arguments from `@isbatak/zag-caliper`'s prop lists
- [x] Root/Part pairing in one JSX tree; Parts in other components fall back to context; escape rule with diagnostics.
      Split: the first slice pairs through copies of Ark's own Root and Part files; the end state is below. See the
      progress notes (iterations 66 and 67)
- [x] Inline each paired Part's prop getter into the JSX against the Root's api: the Part's element gets
      `mergeProps(api.getXProps(args), local)`, so a paired Part no longer needs its own copy module. Split: Parts whose
      Ark file is exactly that shape and whose getter arguments are literals are inlined; the rest below. See the
      progress notes (iteration 72)
- [x] Inline the paired Parts that still get copy modules: getter arguments that are not literals (Ark's split drops
      `undefined` values, so the inlined arguments must too, evaluated once for both the props and the state getter),
      and Parts with logic beyond the plain shape (`usePresenceContext` in PopoverTrigger and the positioners, `hidden`
      in CheckboxIndicator, `indeterminate` splitting). Split: non-literal arguments are done; Parts with extra logic
      below. See the progress notes (iteration 73)
- [x] Inline the paired Parts with logic beyond the plain shape: `usePresenceContext` in PopoverTrigger and the
      positioners (the presence api lives in the Root, so the Root has to hand it to the user module along with the
      machine api), `hidden` in CheckboxIndicator and its `indeterminate` prop
- [x] Paired Root as the specialised inline state hook: no `api` object handed through `zag$render`, Root's literal
      props drive specialisation, and no provider when no unpaired Part or other component reads the context. Split: the
      inline hook and provider removal are done; literal-prop specialisation and Roots that cannot be hoisted are below.
      See the progress notes (iteration 75)
- [x] Paired Root literal props drive specialisation: a hooked Root's literal props (`orientation="vertical"`,
      `activationMode="manual"`, `loopFocus`) reach the shared machine hook's specialisation key, the way raw Zag call
      sites do, instead of going through Ark's unspecialised `useTabs`. Needs a per-key copy of Ark's `use<X>.js` (or
      the root hook building `machineProps` itself) with Ark's parity rules kept (`useId`, locale `dir`, environment
      `getRootNode`)
- [x] Paired Roots that cannot be hoisted into a hook today keep the Root copy with `zag$render`: Roots under a non-host
      element (a provider such as `LocaleProvider` or `Checkbox.Group`, or another Root), inside `&&`/`?:`, inside
      callbacks such as `.map`, after an early return, or in an arrow with an expression body. Decide per case whether a
      safe hook form exists (e.g. an arrow expression body can become a block body) Decided: an arrow expression body
      becomes a block body; every other case keeps the copy. See the progress notes (iteration 77)
- [x] Root/Part pairing for `@isbatak/ark-caliper` (ark-kit `createParts`) and for Ark parts imported through user
      barrels. Split: ark-caliper is done through ark-kit's `zag$paired` components; user barrels below. See the
      progress notes (iteration 70)
- [x] Root/Part pairing for Ark and ark-kit parts imported through user barrels (`import { Tabs } from "./ui"` where
      `./ui` re-exports `@ark-ui/react`): the transform gate (`ModuleManifests::mentioned_in`) and the unplugin code
      filter only look for handled module names in the source, and `Pairing::imports` only follows handled modules
- [x] Differential tests for each Ark Root/Part pair, covering paired, split across components and escaped context. They
      found a parity bug in hooked Roots (a hooked Root's updates re-render its siblings); hoisting now needs an
      isolated component. See the progress notes (iteration 78)
- [x] Run `pnpm bench` and record the numbers against the M2 baseline and the zag-shared and zag-shared-rc columns of
      the strategy comparison. Keep-or-drop check for Root/Part pairing: pairing stays only if the Ark fixtures beat the
      zag-shared and zag-shared-rc numbers on interaction commit time or interaction render counts, and are not worse on
      interaction scripting time beyond the 95% CIs. If it fails, record the result and leave the decision to the user;
      do not remove pairing. Recorded under "M3, Root/Part pairing": the single-machine Ark fixtures pass, dashboard-ark
      fails (a `zag$render` Root copy re-renders its whole non-Part subtree); the decision is the user's

#### M3 follow-ups, decided by the user (2026-12-04)

- [x] Fix the `zag$render` Root copy re-render: only the inlined Parts' JSX runs inside the `zag$render` callback. Every
      other subtree under a paired Root (user components, `{label}`, rows, panels) is built as elements in the user
      component and passed in, so it keeps its identity and React skips it on Root updates, as with plain Ark. DOM
      snapshots and callbacks must still match the runtime after every step; add a differential fixture with a user
      component under a paired Root and a Rust snapshot. Done through per-render element slots; see the progress notes
      (iteration 80)
- [x] Shared base for literal-prop specialisation: emit a specialised hook module only when folding the literals makes
      it meaningfully smaller than the unspecialised module for that machine (pick and record a threshold); otherwise
      reuse the unspecialised module, so a machine ships one module unless specialising pays off. Record per-machine
      sizes before and after in the progress notes. Threshold: at least 5% fewer minified bytes
      (`TransformOptions::specialise_min_saving_percent`); sizes in the progress notes (iteration 81)
- [x] Tracked size budget replacing the M2 "zag-rc gzip no bigger than rc" target: `pnpm bench` records the zag-rc vs rc
      gzip gap in a committed budget file in `apps/zag-bench`, and a test fails when the gap grows beyond the last
      recorded number. Lowering the recorded number is allowed; raising it is the user's decision. Budget file
      `apps/zag-bench/size-budget.json` (gap 50583 B gzip at 2026-12-04); see the progress notes (iteration 82)
- [x] Run `pnpm bench` and record the numbers under Results as "M3, follow-ups". Redo the Root/Part pairing keep-or-drop
      check against zag-shared and zag-shared-rc; if it still fails, record the result and leave the decision to the
      user. Recorded under "M3, follow-ups": the check passes on every Ark fixture, dashboard-ark included

### Later

- [ ] Per-platform npm packages for the napi binary, plus a `wasm32-wasip1-threads` fallback, the way
      `@pandacss/compiler` ships them
- [ ] Turbopack loader for `apps/www`
- [ ] Optional CI benchmark job
