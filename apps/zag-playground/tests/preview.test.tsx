// @vitest-environment jsdom
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

import { initSync } from "@isbatak/zag-compiler/wasm"
import { transformSync } from "oxc-transform-react"
import { act } from "react"
import { createRoot } from "react-dom/client"

import { virtualNodeModules } from "../plugins/zag-files.ts"
import { compile, machinePathOf, withMachine } from "../src/compile.ts"
import { presetSource } from "../src/preset-sources.ts"
import {
  buildPreviewEntries,
  hostModuleSource,
  pickComponent,
  sides,
  type ModuleUrls,
  type Side,
} from "../src/preview-graph.ts"
import { installHost, type ConsoleListener } from "../src/preview-host.ts"
import { mountPreview } from "../src/preview-mount.tsx"
import { describeTarget, formatLogArgs, PreviewSession } from "../src/preview-session.ts"
import { playgroundPackages, presetNames, type PresetName } from "../src/presets.ts"
import type { TransformReact } from "../src/react-compiler.ts"

const require = createRequire(import.meta.url)
initSync({
  module: readFileSync(join(dirname(require.resolve("@isbatak/zag-compiler/wasm")), "zag_compiler_wasm_bg.wasm")),
})
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Object.assign(window, {
  ResizeObserver: class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
})

const files = virtualNodeModules(playgroundPackages)
const transformReact: TransformReact = transformSync

let listener: ConsoleListener | null = null
const registry = installHost(() => listener)
const cache = join(import.meta.dirname, "../node_modules/.cache")
mkdirSync(cache, { recursive: true })
const dir = realpathSync(mkdtempSync(join(cache, "preview-test-")))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

let counter = 0
const write = (code: string) => {
  const path = join(dir, `m${counter++}.mjs`)
  writeFileSync(path, code)
  return path
}
const written = () => readdirSync(dir).map((name) => readFileSync(join(dir, name), "utf8"))
const hosts = new Map<string, string>()
const urls: ModuleUrls = {
  module: write,
  host: (specifier) => {
    const namespace = registry[specifier]
    if (namespace === undefined) throw new Error(`No host module ${specifier}`)
    const url = hosts.get(specifier) ?? write(hostModuleSource(specifier, namespace))
    hosts.set(specifier, url)
    return url
  },
}

const load = (url: string) => import(/* @vite-ignore */ url) as Promise<Record<string, unknown>>

const build = (component: string, machine: { path: string; source: string } | null = null) => {
  const { transform } = compile(files, component, machine)
  return buildPreviewEntries({
    files: withMachine(files, machine),
    component,
    transform,
    transformReact,
    urls,
    nodeEnv: "development",
  })
}

const markup = async (url: string) => {
  const picked = pickComponent(await load(url))
  if (picked === null) throw new Error("no component")
  const Picked = picked.component as () => React.ReactNode
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container, { identifierPrefix: "p-" })
  await act(async () => root.render(<Picked />))
  const ids = new Map<string, string>()
  const html = document.body.innerHTML.replace(/_p-r_[0-9a-z]+_/g, (id) => {
    if (!ids.has(id)) ids.set(id, `id${ids.size}`)
    return ids.get(id) ?? id
  })
  act(() => root.unmount())
  container.remove()
  return html
}

test.each(presetNames)("the %s preset renders the same markup on the runtime and compiled side", async (name) => {
  const entries = await build(presetSource(name))
  const runtime = await markup(entries.runtime)
  expect(runtime).toMatch(/data-[a-z-]+="id0"/)
  expect(await markup(entries.compiled)).toBe(runtime)
})

test("each side gets its own module instances", async () => {
  const entries = await build(presetSource("tabs"))
  expect(entries.runtime).not.toBe(entries.compiled)
  const runtimeTabs = readFileSync(entries.runtime, "utf8")
  const compiledTabs = readFileSync(entries.compiled, "utf8")
  expect(runtimeTabs).toContain("zag-playground")
  expect(compiledTabs).not.toContain("useMachine(")
})

test("process.env.NODE_ENV is replaced, so the modules run in a browser", async () => {
  await build(presetSource("menu"))
  const modules = written()
  expect(modules.some((code) => code.includes('"development" !== "production"'))).toBe(true)
  expect(modules.filter((code) => /\bprocess\./.test(code))).toEqual([])
})

test("an edited machine reaches both sides", async () => {
  const path = machinePathOf(files, "tabs") ?? ""
  const source = files[path]?.replace('orientation: "horizontal"', 'orientation: "vertical"') ?? ""
  expect(source).toContain('orientation: "vertical"')
  const entries = await build(presetSource("tabs"), { path, source })
  for (const side of sides) expect(await markup(entries[side])).toContain('aria-orientation="vertical"')
})

test("unknown imports and bad syntax fail with a message", async () => {
  await expect(build(`import { x } from "left-pad"\nexport const A = () => x`)).rejects.toThrow(
    'Cannot resolve "left-pad" from /src/App.tsx',
  )
  await expect(build("export const A = () => <div>")).rejects.toThrow("Could not transform /src/App.tsx")
})

const mount = async (name: PresetName) => {
  const session = new PreviewSession()
  listener = (side, _method, args) => session.log(side, "callback", formatLogArgs(args))
  const containers = { runtime: document.createElement("div"), compiled: document.createElement("div") }
  for (const side of sides) document.body.append(containers[side])
  const entries = await build(presetSource(name))
  let preview: Awaited<ReturnType<typeof mountPreview>> | undefined
  await act(async () => {
    preview = await mountPreview(entries, containers, session, load)
  })
  const flush = () => act(() => new Promise<void>((resolve) => queueMicrotask(resolve)))
  await flush()
  return {
    session,
    containers,
    flush,
    preview,
    cleanup: () => {
      act(() => preview?.unmount())
      for (const side of sides) containers[side].remove()
      listener = null
    },
  }
}

const logTexts = (session: PreviewSession, side: Side) => session.getSnapshot().logs[side].map((entry) => entry.text)

test("both sides log the same interactions and callbacks, and count renders and commits", async () => {
  vi.spyOn(console, "log").mockImplementation(() => {})
  const { session, containers, flush, preview, cleanup } = await mount("tabs")
  expect(preview?.names).toEqual({ runtime: "Tabs", compiled: "Tabs" })
  const mounted = session.getSnapshot().counts
  for (const side of sides) {
    expect(mounted[side].commits).toBeGreaterThan(0)
    expect(mounted[side].renders).toBeGreaterThan(0)
  }
  for (const side of sides) {
    const trigger = [...containers[side].querySelectorAll("button")].find((button) => button.textContent === "Bruegel")
    await act(async () => trigger?.click())
  }
  await flush()
  const runtimeLog = logTexts(session, "runtime")
  expect(runtimeLog).toContain('click button "Bruegel"')
  expect(runtimeLog).toContain('onValueChange {"value":"bruegel"}')
  expect(logTexts(session, "compiled")).toEqual(runtimeLog)
  for (const side of sides) {
    expect(containers[side].querySelector('[aria-selected="true"]')?.textContent).toBe("Bruegel")
    expect(session.getSnapshot().counts[side].commits).toBeGreaterThan(mounted[side].commits)
  }
  session.clearLog()
  await flush()
  expect(session.getSnapshot().logs).toEqual({ runtime: [], compiled: [] })
  cleanup()
  vi.restoreAllMocks()
})

test("a component that throws shows its error on that side", async () => {
  const session = new PreviewSession()
  const containers = { runtime: document.createElement("div"), compiled: document.createElement("div") }
  const entries = await build(`export function Broken() { throw new Error("boom") }`)
  vi.spyOn(console, "error").mockImplementation(() => {})
  let preview: Awaited<ReturnType<typeof mountPreview>> | undefined
  await act(async () => {
    preview = await mountPreview(entries, containers, session, load)
  })
  for (const side of sides) expect(containers[side].textContent).toBe("Error: boom")
  act(() => preview?.unmount())
  vi.restoreAllMocks()
})

test("log helpers format callback details and event targets", () => {
  expect(formatLogArgs(["onOpenChange", { open: true, fn: () => {} }])).toBe('onOpenChange {"open":true,"fn":"ƒ"}')
  const button = document.createElement("button")
  button.textContent = "  The   Tower of Babel "
  expect(describeTarget(button)).toBe('button "The Tower of Babel"')
  button.setAttribute("aria-label", "Close")
  expect(describeTarget(button)).toBe('button "Close"')
  expect(describeTarget(null)).toBe("page")
})

test("pickComponent prefers the default export, then the first capitalised function", () => {
  const Second = () => null
  const First = () => null
  expect(pickComponent({ Second, First, helper: () => null })?.name).toBe("First")
  expect(pickComponent({ default: Second, First })?.name).toBe("default")
  expect(pickComponent({ value: 1 })).toBeNull()
})
