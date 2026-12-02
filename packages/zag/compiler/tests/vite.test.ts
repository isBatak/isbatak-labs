import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import react from "@vitejs/plugin-react"
import { build, createServer, resolveConfig, type Plugin, type PluginOption, type Rollup } from "vite"

import type { HookStrategy } from "../src/index.ts"
import zagCompiler, { type ZagCompilerOptions } from "../src/vite.ts"

const hookStrategies: HookStrategy[] = ["call-site", "shared"]

const id = fileURLToPath(new URL("../App.tsx", import.meta.url))

const app = (body: string) => `import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Tabs() {
  ${body}
  return <div {...api.getRootProps()} />;
}
`

const tabsApp = app(`const service = useMachine(tabs.machine, { id: "t", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);`)

const bailoutApp = app(`let service = useMachine(tabs.machine, { id: "t" });
  const api = tabs.connect(service, normalizeProps);`)

const optedOutApp = `"use no zag";\n${tabsApp}`

const escapingApp = `import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function useTabsApi() {
  const service = useMachine(tabs.machine, { id: "t", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return api;
}
`

const entry = (source: string): Plugin => ({
  name: "entry",
  enforce: "pre",
  resolveId: (source) => (source === "entry" ? id : null),
  load: (loaded) => (loaded === id ? source : null),
})

const run = async (
  source: string,
  options?: ZagCompilerOptions,
  bundled: string[] = [],
  plugins: PluginOption[] = [],
) => {
  const warnings: string[] = []
  const infos: string[] = []
  const output = (await build({
    configFile: false,
    mode: "production",
    logLevel: "silent",
    oxc: { jsx: { runtime: "automatic" } },
    plugins: [entry(source), zagCompiler(options), ...plugins],
    build: {
      write: false,
      minify: false,
      rolldownOptions: {
        input: "entry",
        preserveEntrySignatures: "strict",
        external: (source) =>
          !source.startsWith("/") &&
          !source.startsWith(".") &&
          !source.startsWith("zag:hook/") &&
          !bundled.some((name) => source.startsWith(name)),
        onLog: (level, log) => {
          if (log.plugin !== "zag-compiler") return
          const line = `${log.loc?.file}:${log.loc?.line}:${log.loc?.column} ${log.message}`
          if (level === "info") infos.push(line)
          else warnings.push(line)
        },
      },
    },
  })) as Rollup.RollupOutput
  const code = output.output[0].code
  expect(code.includes("// \\0zag:hook/")).toBe(
    options?.hookStrategy === "shared" && /function use\w+Machine(?:\$\d+)?\(/.test(code),
  )
  return { code, warnings, infos }
}

test("is a pre plugin named zag-compiler, followed by the React Compiler memo check", () => {
  const plugins = zagCompiler()
  expect(plugins.map((plugin) => [plugin.name, plugin.enforce])).toEqual([
    ["zag-compiler", "pre"],
    ["zag-compiler:memo-check", "post"],
  ])
})

test.for(hookStrategies)(
  "compiles a raw tabs call site in a Vite build under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(tabsApp, { panicThreshold: "all", hookStrategy })
    expect(warnings).toEqual([])
    expect(code).toContain("function useTabsMachine(")
    expect(code).not.toContain("tabs.connect")
  },
)

test.for(hookStrategies)(
  "prints bailouts as warnings and keeps the call site on the runtime under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(bailoutApp, { hookStrategy })
    expect(code).not.toContain("useTabsMachine")
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain("error[unsupported-construct]")
    expect(warnings[0]).toContain(`${id}:5:16`)
  },
)

test.for(hookStrategies)(
  "fails the build on a bailout when panicThreshold is all under hookStrategy %s",
  async (hookStrategy) => {
    await expect(run(bailoutApp, { panicThreshold: "all", hookStrategy })).rejects.toThrow(
      /error\[unsupported-construct\]/,
    )
  },
)

test.for(hookStrategies)(
  "only warns about errors when panicThreshold is critical under hookStrategy %s",
  async (hookStrategy) => {
    const { warnings } = await run(bailoutApp, { panicThreshold: "critical", hookStrategy })
    expect(warnings).toHaveLength(1)
  },
)

test.for(hookStrategies)(
  "warns about opted-out components without failing the build under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(optedOutApp, { panicThreshold: "all", hookStrategy })
    expect(code).not.toContain("useTabsMachine")
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain("warning[opted-out]")
  },
)

test.for(hookStrategies)(
  "logs api escapes as info without failing the build under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings, infos } = await run(escapingApp, { panicThreshold: "all", hookStrategy })
    expect(code).toContain("useTabsMachine")
    expect(warnings).toEqual([])
    expect(infos).toEqual([
      `${id}:7:9 info[api-escape] @zag-js/tabs: api is returned from useTabsApi, so it escapes and its prop getters stay behind the generated hook`,
    ])
  },
)

test("logs no api escapes for a component that keeps api local", async () => {
  expect((await run(tabsApp, { panicThreshold: "all" })).infos).toEqual([])
})

const packageRoot = fileURLToPath(new URL("..", import.meta.url))

const arkUseTabs = realpathSync(join(packageRoot, "node_modules/@ark-ui/react/dist/components/tabs/use-tabs.js"))

const arkTabsApp = `import { Tabs } from "@ark-ui/react/tabs";

export function App() {
  return (
    <Tabs.Root defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">A</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">Panel</Tabs.Content>
    </Tabs.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useTabs and usePresence inside node_modules in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    expect(arkUseTabs).toContain("/node_modules/.pnpm/")
    const { code, warnings } = await run(arkTabsApp, { panicThreshold: "all", hookStrategy }, ["@ark-ui/", "@zag-js/"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useTabsMachine(")
    expect(code.match(/useTabsMachine\(/g)).toHaveLength(2)
    expect(code).not.toMatch(/useMachine\(tabs\S*\.machine/)
    expect(code).toContain("function usePresenceMachine(")
    expect(code.match(/usePresenceMachine\(/g)).toHaveLength(2)
    expect(code).not.toMatch(/useMachine\(presence\S*\.machine/)
  },
)

const reactCompiler = () => react({ compiler: { panicThreshold: "all_errors" } })

test("fails a memo compiler build when React Compiler skips Ark's hooks in node_modules under hookStrategy call-site", async () => {
  await expect(
    run(arkTabsApp, { panicThreshold: "all", memo: "compiler" }, ["@ark-ui/", "@zag-js/"], [reactCompiler()]),
  ).rejects.toThrow(/use(?:Tabs|Presence)Machine in \S+\/node_modules\/\S+ was not memoised by React Compiler/)
})

test("builds Ark under memo compiler with hookStrategy shared, where React Compiler compiles the hook modules", async () => {
  const { code, warnings } = await run(
    arkTabsApp,
    { panicThreshold: "all", hookStrategy: "shared", memo: "compiler" },
    ["@ark-ui/", "@zag-js/"],
    [reactCompiler()],
  )
  expect(warnings).toEqual([])
  expect(code).toContain("function useTabsMachine(")
  expect(code).toContain("function usePresenceMachine(")
  const hookRegions = code.split(/\n(?=\/\/ )/).filter((region) => region.startsWith("// \\0zag:hook/"))
  expect(hookRegions).toHaveLength(2)
  for (const region of hookRegions) {
    expect(region).toMatch(/\bconst \$ = c\(\d+\);/)
    expect(region).not.toMatch(/\buseMemo\(|\buseCallback\(/)
  }
})

const popoverApp = `import * as popover from "@zag-js/popover";
import { normalizeProps, useMachine } from "@zag-js/react";
import { Portal } from "@zag-js/react";

export function Popover() {
  const service = useMachine(popover.machine, { id: "p" });
  const api = popover.connect(service, normalizeProps);
  return (
    <>
      <button {...api.getTriggerProps()}>Open</button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <div {...api.getTitleProps()}>Title</div>
            <button {...api.getCloseTriggerProps()}>Close</button>
          </div>
        </div>
      </Portal>
    </>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw popover call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(popoverApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/popover"])
    expect(warnings).toEqual([])
    expect(code).toContain("function usePopoverMachine(")
    expect(code).not.toMatch(/useMachine\(popover\S*\.machine/)
  },
)

const arkPopoverApp = `import { Popover } from "@ark-ui/react/popover";
import { Portal } from "@ark-ui/react/portal";

export function App() {
  return (
    <Popover.Root>
      <Popover.Trigger>Open</Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.Title>Title</Popover.Title>
            <Popover.CloseTrigger>Close</Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's usePopover and usePresence in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkPopoverApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function usePopoverMachine(")
    expect(code).not.toMatch(/useMachine\(popover\S*\.machine/)
    expect(code).toContain("function usePresenceMachine(")
    expect(code).not.toMatch(/useMachine\(presence\S*\.machine/)
  },
)

const tooltipApp = `import * as tooltip from "@zag-js/tooltip";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Tooltip() {
  const service = useMachine(tooltip.machine, { id: "t" });
  const api = tooltip.connect(service, normalizeProps);
  return (
    <>
      <button {...api.getTriggerProps()}>Hover</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>Tip</div>
      </div>
    </>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw tooltip call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(tooltipApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/tooltip"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useTooltipMachine(")
    expect(code).not.toMatch(/useMachine\(tooltip\S*\.machine/)
    expect(code.match(/= createStore\(/g)).toHaveLength(1)
  },
)

const arkTooltipApp = `import { Tooltip } from "@ark-ui/react/tooltip";

export function App() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>Hover</Tooltip.Trigger>
      <Tooltip.Positioner>
        <Tooltip.Content>Tip</Tooltip.Content>
      </Tooltip.Positioner>
    </Tooltip.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useTooltip and usePresence in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkTooltipApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useTooltipMachine(")
    expect(code).not.toMatch(/useMachine\(tooltip\S*\.machine/)
    expect(code).toContain("function usePresenceMachine(")
    expect(code).not.toMatch(/useMachine\(presence\S*\.machine/)
    expect(code.match(/= createStore\(/g)).toHaveLength(1)
  },
)

const accordionApp = `import * as accordion from "@zag-js/accordion";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Accordion() {
  const service = useMachine(accordion.machine, { id: "a" });
  const api = accordion.connect(service, normalizeProps);
  return (
    <div {...api.getRootProps()}>
      <div {...api.getItemProps({ value: "a" })}>
        <button {...api.getItemTriggerProps({ value: "a" })}>A</button>
        <div {...api.getItemContentProps({ value: "a" })}>Panel</div>
      </div>
    </div>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw accordion call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(accordionApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/accordion"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useAccordionMachine(")
    expect(code).not.toMatch(/useMachine\(accordion\S*\.machine/)
  },
)

const arkAccordionApp = `import { Accordion } from "@ark-ui/react/accordion";

export function App() {
  return (
    <Accordion.Root>
      <Accordion.Item value="a">
        <Accordion.ItemTrigger>A</Accordion.ItemTrigger>
        <Accordion.ItemContent>Panel</Accordion.ItemContent>
      </Accordion.Item>
    </Accordion.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useAccordion and useCollapsible in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkAccordionApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useAccordionMachine(")
    expect(code).not.toMatch(/useMachine\(accordion\S*\.machine/)
    expect(code).toContain("function useCollapsibleMachine(")
    expect(code).not.toMatch(/useMachine\(collapsible\S*\.machine/)
  },
)

test("transforms handled packages in node_modules and skips the rest", () => {
  const transform = zagCompiler()[0]?.transform
  if (!transform || typeof transform !== "object" || !transform.filter?.id) throw new Error("no transform filter")
  const { exclude } = transform.filter.id as { exclude: RegExp }
  const store = "/repo/node_modules/.pnpm"
  expect(exclude.test(arkUseTabs)).toBe(false)
  expect(exclude.test(`${store}/@ark-ui+react@6.0.0_x/node_modules/@ark-ui/react/dist/index.js`)).toBe(false)
  expect(exclude.test("/app/node_modules/@ark-ui/react/dist/components/tabs/use-tabs.js")).toBe(false)
  expect(exclude.test("/app/node_modules/@isbatak/ark-caliper/dist/index.js")).toBe(false)
  expect(exclude.test("/app/src/App.tsx")).toBe(false)
  expect(exclude.test(`${store}/@zag-js+tabs@2.0.0/node_modules/@zag-js/tabs/dist/index.mjs`)).toBe(true)
  expect(exclude.test("/app/node_modules/@ark-ui/solid/dist/index.js")).toBe(true)
  expect(exclude.test("/app/node_modules/@ark-ui/react-extra/dist/index.js")).toBe(true)
  expect(exclude.test("/app/node_modules/some-lib/node_modules/@ark-ui/react/dist/index.js")).toBe(true)
  expect(exclude.test("\0zag:hook/tabs.js?spec=9a45614ca49a9dcd")).toBe(true)
})

test("removes handled and shared packages from optimizeDeps", async () => {
  const root = mkdtempSync(join(tmpdir(), "zag-compiler-"))
  try {
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({
        dependencies: { "@ark-ui/react": "*", "@isbatak/ark-caliper": "*", "@isbatak/ui": "*", react: "*" },
        devDependencies: { "@isbatak/ark-kit": "*" },
      }),
    )
    const config = await resolveConfig(
      {
        configFile: false,
        root,
        logLevel: "silent",
        plugins: [zagCompiler()],
        optimizeDeps: {
          include: [
            "react",
            "@ark-ui/react/tabs",
            "@isbatak/ark-caliper",
            "@ark-ui/react > @zag-js/tabs",
            "@zag-js/popover > @zag-js/dismissable",
          ],
          exclude: ["@ark-ui/react", "lodash"],
        },
      },
      "serve",
    )
    expect(config.optimizeDeps.include).toEqual(["react", "@ark-ui/react > @zag-js/tabs"])
    expect([...(config.optimizeDeps.exclude ?? [])].sort()).toEqual([
      "@ark-ui/react",
      "@isbatak/ark-caliper",
      "@isbatak/ark-kit",
      "@zag-js/aria-hidden",
      "@zag-js/dismissable",
      "@zag-js/focus-trap",
      "@zag-js/focus-visible",
      "@zag-js/remove-scroll",
      "@zag-js/tooltip",
      "lodash",
    ])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("bundles one shared tabs hook module for a raw and an Ark call site under hookStrategy shared", async () => {
  const source = `${arkTabsApp}
import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function RawTabs() {
  const service = useMachine(tabs.machine, { id: "t", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()} />;
}
`
  const callSite = await run(source, { panicThreshold: "all" }, ["@ark-ui/", "@zag-js/"])
  expect(callSite.warnings).toEqual([])
  expect(callSite.code.match(/function useTabsMachine(?:\$\d+)?\(/g)).toHaveLength(2)
  const shared = await run(source, { panicThreshold: "all", hookStrategy: "shared" }, ["@ark-ui/", "@zag-js/"])
  expect(shared.warnings).toEqual([])
  expect(shared.code.match(/function useTabsMachine(?:\$\d+)?\(/g)).toHaveLength(1)
  expect(shared.code.match(/useTabsMachine\(\{/g)).toHaveLength(2)
  expect(shared.code).not.toContain("tabs.connect")
  expect(shared.code).not.toContain('from "zag:hook/')
  expect(shared.code).toContain("// \\0zag:hook/tabs.js?spec=")
  expect(shared.code).toContain("// \\0zag:hook/presence.js?spec=")
})

test("serves shared hook modules on the Vite dev server", async () => {
  const server = await createServer({
    configFile: false,
    root: packageRoot,
    logLevel: "silent",
    plugins: [zagCompiler({ panicThreshold: "all", hookStrategy: "shared" })],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const result = await server.transformRequest(`/@fs${arkUseTabs}`)
    const specifier = result?.code.match(/"(\/@id\/__x00__zag:hook\/tabs\.js\?spec=[0-9a-f]+)"/)?.[1]
    expect(specifier).toBeDefined()
    expect(result?.code).not.toContain("function useTabsMachine(")
    const hook = await server.transformRequest(specifier!.replace("/@id/__x00__", ""))
    expect(hook?.code).toContain("export function useTabsMachine(")
    expect(hook?.map && "sources" in hook.map ? hook.map.sources : undefined).toEqual(["zag:hook/tabs.js"])
    await expect(server.transformRequest("zag:hook/tabs.js?spec=0")).rejects.toThrow(
      /was not generated by a transformed module/,
    )
  } finally {
    await server.close()
  }
})

test("compiles Ark's useTabs on the Vite dev server", async () => {
  const server = await createServer({
    configFile: false,
    root: packageRoot,
    logLevel: "silent",
    plugins: [zagCompiler({ panicThreshold: "all" })],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    expect(server.config.optimizeDeps.exclude).toContain("@ark-ui/react")
    const result = await server.transformRequest(`/@fs${arkUseTabs}`)
    expect(result?.code).toContain("function useTabsMachine(")
    expect(result?.code).toContain("useTabsMachine(machineProps, normalizeProps)")
  } finally {
    await server.close()
  }
})

test("shares one @zag-js/dismissable instance between compiled and pre-bundled runtime code on the dev server", async () => {
  const server = await createServer({
    configFile: false,
    root: packageRoot,
    logLevel: "silent",
    oxc: { jsx: { runtime: "automatic" } },
    plugins: [entry(popoverApp), zagCompiler({ panicThreshold: "all" })],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: ["@zag-js/popover"] },
  })
  try {
    const dismissable = (code: string | undefined) =>
      code?.match(/"([^"]*\/@zag-js\/dismissable\/dist\/index\.mjs[^"]*)"/)?.[1]
    const compiled = await server.transformRequest(id)
    expect(compiled?.code).toContain("function usePopoverMachine(")
    const runtimeUrl = compiled?.code.match(/"(\/node_modules\/\.vite\/deps\/@zag-js_popover\.js[^"]*)"/)?.[1]
    expect(runtimeUrl).toBeDefined()
    const runtime = await server.transformRequest(runtimeUrl!)
    expect(runtime?.code).not.toContain("layerStack")
    expect(dismissable(runtime?.code)).toMatch(/^\/@fs\//)
    expect(dismissable(runtime?.code)).toBe(dismissable(compiled?.code))
  } finally {
    await server.close()
  }
})

test("shares one tooltip store and focus-visible state between compiled and runtime code on the dev server", async () => {
  const server = await createServer({
    configFile: false,
    root: packageRoot,
    logLevel: "silent",
    oxc: { jsx: { runtime: "automatic" } },
    plugins: [entry(tooltipApp), zagCompiler({ panicThreshold: "all" })],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: ["@zag-js/tooltip", "@zag-js/focus-visible"] },
  })
  try {
    const url = (code: string | undefined, path: RegExp) =>
      [...(code ?? "").matchAll(/"([^"]+)"/g)].map((match) => match[1]).find((specifier) => path.test(specifier))
    const compiled = await server.transformRequest(id)
    expect(compiled?.code).toContain("function useTooltipMachine(")
    const runtimeIndex = url(compiled?.code, /\/@zag-js\/tooltip\/dist\/index\.mjs/)
    expect(runtimeIndex).toMatch(/^\/@fs\//)
    const index = await server.transformRequest(runtimeIndex!)
    const machine = await server.transformRequest(url(index?.code, /\/tooltip\.machine\.mjs/)!)
    const store = /\/@zag-js\/tooltip\/dist\/tooltip\.store\.mjs/
    const focusVisible = /\/@zag-js\/focus-visible\/dist\/index\.mjs/
    expect(url(compiled?.code, store)).toMatch(/^\/@fs\//)
    expect(url(machine?.code, store)).toBe(url(compiled?.code, store))
    expect(url(compiled?.code, focusVisible)).toMatch(/^\/@fs\//)
    expect(url(machine?.code, focusVisible)).toBe(url(compiled?.code, focusVisible))
  } finally {
    await server.close()
  }
})

const checkboxApp = `import * as checkbox from "@zag-js/checkbox";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Checkbox() {
  const service = useMachine(checkbox.machine, { id: "c" });
  const api = checkbox.connect(service, normalizeProps);
  return (
    <label {...api.getRootProps()}>
      <div {...api.getControlProps()} />
      <span {...api.getLabelProps()}>Label</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw checkbox call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(checkboxApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/checkbox"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useCheckboxMachine(")
    expect(code).not.toMatch(/useMachine\(checkbox\S*\.machine/)
  },
)

const arkCheckboxApp = `import { Checkbox } from "@ark-ui/react/checkbox";

export function App() {
  return (
    <Checkbox.Root>
      <Checkbox.Control>
        <Checkbox.Indicator>✓</Checkbox.Indicator>
      </Checkbox.Control>
      <Checkbox.Label>Label</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useCheckbox in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkCheckboxApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useCheckboxMachine(")
    expect(code).not.toMatch(/useMachine\(checkbox\S*\.machine/)
    expect(code.match(/var listenerMap = /g)).toHaveLength(1)
  },
)

test("shares one @zag-js/focus-visible instance between compiled and pre-bundled checkbox code on the dev server", async () => {
  const server = await createServer({
    configFile: false,
    root: packageRoot,
    logLevel: "silent",
    oxc: { jsx: { runtime: "automatic" } },
    plugins: [entry(checkboxApp), zagCompiler({ panicThreshold: "all" })],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: ["@zag-js/checkbox"] },
  })
  try {
    const focusVisible = (code: string | undefined) =>
      code?.match(/"([^"]*\/@zag-js\/focus-visible\/dist\/index\.mjs[^"]*)"/)?.[1]
    const compiled = await server.transformRequest(id)
    expect(compiled?.code).toContain("function useCheckboxMachine(")
    const runtimeUrl = compiled?.code.match(/"(\/node_modules\/\.vite\/deps\/@zag-js_checkbox\.js[^"]*)"/)?.[1]
    expect(runtimeUrl).toBeDefined()
    const runtime = await server.transformRequest(runtimeUrl!)
    expect(runtime?.code).not.toContain("listenerMap")
    expect(focusVisible(runtime?.code)).toMatch(/^\/@fs\//)
    expect(focusVisible(runtime?.code)).toBe(focusVisible(compiled?.code))
  } finally {
    await server.close()
  }
})

const switchApp = `import * as zagSwitch from "@zag-js/switch";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Switch() {
  const service = useMachine(zagSwitch.machine, { id: "s" });
  const api = zagSwitch.connect(service, normalizeProps);
  return (
    <label {...api.getRootProps()}>
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>Label</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw switch call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(switchApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/switch"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useSwitchMachine(")
    expect(code).not.toMatch(/useMachine\(zagSwitch\S*\.machine/)
  },
)

const arkSwitchApp = `import { Switch } from "@ark-ui/react/switch";

export function App() {
  return (
    <Switch.Root>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.Label>Label</Switch.Label>
      <Switch.HiddenInput />
    </Switch.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useSwitch in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkSwitchApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useSwitchMachine(")
    expect(code).not.toMatch(/useMachine\(zagSwitch\S*\.machine/)
    expect(code.match(/var listenerMap = /g)).toHaveLength(1)
  },
)

const toggleGroupApp = `import * as toggleGroup from "@zag-js/toggle-group";
import { normalizeProps, useMachine } from "@zag-js/react";

export function ToggleGroup() {
  const service = useMachine(toggleGroup.machine, { id: "t" });
  const api = toggleGroup.connect(service, normalizeProps);
  return (
    <div {...api.getRootProps()}>
      <button {...api.getItemProps({ value: "bold" })}>B</button>
      <button {...api.getItemProps({ value: "italic" })}>I</button>
    </div>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw toggle-group call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(toggleGroupApp, { panicThreshold: "all", hookStrategy }, [
      "@zag-js/toggle-group",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useToggleGroupMachine(")
    expect(code).not.toMatch(/useMachine\(toggleGroup\S*\.machine/)
  },
)

const arkToggleGroupApp = `import { ToggleGroup } from "@ark-ui/react/toggle-group";

export function App() {
  return (
    <ToggleGroup.Root>
      <ToggleGroup.Item value="bold">B</ToggleGroup.Item>
      <ToggleGroup.Item value="italic">I</ToggleGroup.Item>
    </ToggleGroup.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useToggleGroup in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkToggleGroupApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useToggleGroupMachine(")
    expect(code).not.toMatch(/useMachine\(toggleGroup\S*\.machine/)
  },
)

const dialogApp = `import * as dialog from "@zag-js/dialog";
import { normalizeProps, Portal, useMachine } from "@zag-js/react";

export function Dialog() {
  const service = useMachine(dialog.machine, { id: "d" });
  const api = dialog.connect(service, normalizeProps);
  return (
    <>
      <button {...api.getTriggerProps()}>Open</button>
      <Portal>
        <div {...api.getBackdropProps()} />
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <h2 {...api.getTitleProps()}>Title</h2>
            <button {...api.getCloseTriggerProps()}>Close</button>
          </div>
        </div>
      </Portal>
    </>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw dialog call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(dialogApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useDialogMachine(")
    expect(code).not.toMatch(/useMachine\(dialog\S*\.machine/)
  },
)

const arkDialogApp = `import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";

export function App() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Title>Title</Dialog.Title>
            <Dialog.CloseTrigger>Close</Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useDialog in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkDialogApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useDialogMachine(")
    expect(code).toContain("function usePresenceMachine(")
    expect(code).not.toMatch(/useMachine\(dialog\S*\.machine/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const selectApp = `import * as select from "@zag-js/select";
import { normalizeProps, useMachine } from "@zag-js/react";

const collection = select.collection({ items: ["Bosch", "Goya"] });

export function Select() {
  const service = useMachine(select.machine, { id: "s", collection });
  const api = select.connect(service, normalizeProps);
  return (
    <div {...api.getRootProps()}>
      <button {...api.getTriggerProps()}>{api.valueAsString}</button>
      <div {...api.getPositionerProps()}>
        <ul {...api.getContentProps()}>
          <li {...api.getItemProps({ item: "Bosch" })}>Bosch</li>
          <li {...api.getItemProps({ item: "Goya" })}>Goya</li>
        </ul>
      </div>
      <select {...api.getHiddenSelectProps()} />
    </div>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw select call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(selectApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useSelectMachine(")
    expect(code).not.toMatch(/useMachine\(select\S*\.machine/)
  },
)

const menuApp = `import * as menu from "@zag-js/menu";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Menu() {
  const service = useMachine(menu.machine, { id: "m" });
  const api = menu.connect(service, normalizeProps);
  return (
    <div>
      <button {...api.getTriggerProps()}>Paintings</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getItemProps({ value: "bosch" })}>Bosch</div>
          <div {...api.getItemProps({ value: "goya" })}>Goya</div>
        </div>
      </div>
    </div>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw menu call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(menuApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useMenuMachine(")
    expect(code).toContain("const machineService = {")
    expect(code).not.toMatch(/useMachine\(menu\S*\.machine/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const nestedMenuApp = `import * as menu from "@zag-js/menu";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useEffect } from "react";

export function Menu() {
  const service = useMachine(menu.machine, { id: "m" });
  const api = menu.connect(service, normalizeProps);
  const subService = useMachine(menu.machine, { id: "s" });
  const subApi = menu.connect(subService, normalizeProps);
  useEffect(() => {
    api.setChild(subService);
    subApi.setParent(service);
  }, []);
  return (
    <div>
      <button {...api.getTriggerProps()}>Paintings</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getTriggerItemProps(subApi)}>Schools</div>
        </div>
      </div>
      <div {...subApi.getPositionerProps()}>
        <div {...subApi.getContentProps()}>
          <div {...subApi.getItemProps({ value: "baroque" })}>Baroque</div>
        </div>
      </div>
    </div>
  );
}
`

test.for(hookStrategies)(
  "compiles nested raw menus whose services escape in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(nestedMenuApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/"])
    expect(warnings).toEqual([])
    expect(code.match(/function useMenuMachine\(/g)).toHaveLength(1)
    expect(code).not.toMatch(/useMachine\(menu\S*\.machine/)
    expect(code).toMatch(/, machineService\]/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const arkSelectApp = `import { Select, createListCollection } from "@ark-ui/react/select";

const collection = createListCollection({ items: ["Bosch", "Goya"] });

export function App() {
  return (
    <Select.Root collection={collection}>
      <Select.Trigger>
        <Select.ValueText />
      </Select.Trigger>
      <Select.Positioner>
        <Select.Content>
          <Select.Item item="Bosch">Bosch</Select.Item>
          <Select.Item item="Goya">Goya</Select.Item>
        </Select.Content>
      </Select.Positioner>
      <Select.HiddenSelect />
    </Select.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useSelect in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkSelectApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useSelectMachine(")
    expect(code).toContain("function usePresenceMachine(")
    expect(code).not.toMatch(/useMachine\(select\S*\.machine/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const comboboxApp = `import * as combobox from "@zag-js/combobox";
import { normalizeProps, useMachine } from "@zag-js/react";

const collection = combobox.collection({ items: ["Bosch", "Goya"] });

export function Combobox() {
  const service = useMachine(combobox.machine, { id: "c", collection });
  const api = combobox.connect(service, normalizeProps);
  return (
    <div {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
        <button {...api.getTriggerProps()}>Open</button>
      </div>
      <div {...api.getPositionerProps()}>
        <ul {...api.getContentProps()}>
          <li {...api.getItemProps({ item: "Bosch" })}>Bosch</li>
          <li {...api.getItemProps({ item: "Goya" })}>Goya</li>
        </ul>
      </div>
    </div>
  );
}
`

test.for(hookStrategies)(
  "compiles a raw combobox call site in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(comboboxApp, { panicThreshold: "all", hookStrategy }, ["@zag-js/"])
    expect(warnings).toEqual([])
    expect(code).toContain("function useComboboxMachine(")
    expect(code).not.toMatch(/useMachine\(combobox\S*\.machine/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const arkComboboxApp = `import { Combobox, createListCollection } from "@ark-ui/react/combobox";

const collection = createListCollection({ items: ["Bosch", "Goya"] });

export function App() {
  return (
    <Combobox.Root collection={collection}>
      <Combobox.Control>
        <Combobox.Input />
        <Combobox.Trigger>Open</Combobox.Trigger>
      </Combobox.Control>
      <Combobox.Positioner>
        <Combobox.Content>
          <Combobox.Item item="Bosch">Bosch</Combobox.Item>
          <Combobox.Item item="Goya">Goya</Combobox.Item>
        </Combobox.Content>
      </Combobox.Positioner>
    </Combobox.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useCombobox in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkComboboxApp, { panicThreshold: "all", hookStrategy }, [
      "@ark-ui/",
      "@zag-js/",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useComboboxMachine(")
    expect(code).toContain("function usePresenceMachine(")
    expect(code).not.toMatch(/useMachine\(combobox\S*\.machine/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const arkMenuApp = `import { Menu } from "@ark-ui/react/menu";

export function App() {
  return (
    <Menu.Root>
      <Menu.Trigger>Paintings</Menu.Trigger>
      <Menu.Positioner>
        <Menu.Content>
          <Menu.Item value="bosch">Bosch</Menu.Item>
          <Menu.Root>
            <Menu.TriggerItem>Schools</Menu.TriggerItem>
            <Menu.Positioner>
              <Menu.Content>
                <Menu.Item value="baroque">Baroque</Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Menu.Root>
        </Menu.Content>
      </Menu.Positioner>
    </Menu.Root>
  );
}
`

test.for(hookStrategies)(
  "compiles Ark's useMenu, nested included, in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkMenuApp, { panicThreshold: "all", hookStrategy }, ["@ark-ui/", "@zag-js/"])
    expect(warnings).toEqual([])
    expect(code.match(/function useMenuMachine\(/g)).toHaveLength(1)
    expect(code).toContain("function usePresenceMachine(")
    expect(code).not.toMatch(/useMachine\(menu\S*\.machine/)
    expect(code).toMatch(/, machineService\]/)
    expect(code.match(/var layerStack = /g)).toHaveLength(1)
  },
)

const arkCaliperApp = `import { Caliper } from "@isbatak/ark-caliper/react";

export function App() {
  return (
    <Caliper.Root>
      <Caliper.OverlayTrigger />
      <Caliper.Frame>
        <Caliper.Subject>Subject</Caliper.Subject>
      </Caliper.Frame>
    </Caliper.Root>
  );
}
`

test.for(hookStrategies)(
  "specialises ark-kit's definePrimitive for ark-caliper in a Vite build under panicThreshold all under hookStrategy %s",
  async (hookStrategy) => {
    const { code, warnings } = await run(arkCaliperApp, { panicThreshold: "all", hookStrategy }, [
      "@isbatak/ark-caliper",
      "@isbatak/ark-kit",
      "@isbatak/zag-caliper",
    ])
    expect(warnings).toEqual([])
    expect(code).toContain("function useZagCaliperMachine(")
    expect(code).toMatch(/useCompiledMachine: useZagCaliperMachine/)
    expect(code).toContain("function useCompiledMachineApi(")
  },
)
