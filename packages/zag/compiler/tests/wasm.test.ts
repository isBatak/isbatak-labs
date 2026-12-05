import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

import { transform as nativeTransform } from "../src/index.ts"
import { Compiler, initSync, version, type Files } from "../wasm/zag_compiler_wasm.js"

const packageRoot = fileURLToPath(new URL("..", import.meta.url))

initSync({ module: readFileSync(new URL("../wasm/zag_compiler_wasm_bg.wasm", import.meta.url)) })

const tabsApp = `import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Tabs() {
  const service = useMachine(tabs.machine, { id: "t", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()} />;
}
`

const distFiles = (dir: string, root: string, files: Files) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) distFiles(path, root, files)
    else if (!/\.d\.m?ts$|\.map$/.test(name)) files[relative(root, path)] = readFileSync(path, "utf8")
  }
}

const virtualNodeModules = (packages: string[]) => {
  const files: Files = {}
  const pending = packages.map((name) => ({ name, dir: realpathSync(join(packageRoot, "node_modules", name)) }))
  for (let next = pending.pop(); next; next = pending.pop()) {
    const { name, dir } = next
    const key = `/node_modules/${name}/package.json`
    if (files[key]) continue
    const json = readFileSync(join(dir, "package.json"), "utf8")
    files[key] = json
    const dist: Files = {}
    distFiles(join(dir, "dist"), dir, dist)
    for (const [path, source] of Object.entries(dist)) files[`/node_modules/${name}/${path}`] = source
    const store = name.split("/").reduce((path) => dirname(path), dir)
    const { dependencies = {} } = JSON.parse(json) as { dependencies?: Record<string, string> }
    for (const dependency of Object.keys(dependencies).filter((key) => key.startsWith("@zag-js/"))) {
      pending.push({ name: dependency, dir: realpathSync(join(store, dependency)) })
    }
  }
  return files
}

const storePathsToVirtual = (code: string) =>
  code.replace(/\/[^"]*\/node_modules\/\.pnpm\/[^/]+\/node_modules\//g, "/node_modules/")

const compiler = new Compiler(virtualNodeModules(["@zag-js/tabs", "@zag-js/react"]))

test("loads the wasm build", () => {
  expect(version()).toBe("0.0.0")
})

test("transforms from a file map exactly like the native binding transforms from disk", () => {
  const wasm = compiler.transform(tabsApp, "/src/App.tsx")
  const native = nativeTransform(tabsApp, join(packageRoot, "App.tsx"))
  expect(wasm.diagnostics).toEqual([])
  expect(wasm.code).toBe(native.code)
  expect(wasm.hooks.map((hook) => hook.id)).toEqual(native.hooks.map((hook) => hook.id))
  expect(wasm.hooks.map((hook) => hook.code)).toEqual(native.hooks.map((hook) => storePathsToVirtual(hook.code)))
  expect(JSON.parse(wasm.map ?? "null")).toMatchObject({ sources: ["/src/App.tsx"] })
})

test("dumps the machine IR and the generated hook for each imported machine", () => {
  const passes = compiler.passes(tabsApp, "/src/App.tsx")
  expect(passes.machines).toHaveLength(1)
  const [tabs] = passes.machines
  expect(tabs).toMatchObject({
    specifier: "@zag-js/tabs",
    package: "@zag-js/tabs",
    version: "2.0.0-next.3",
    diagnostics: [],
  })
  expect(tabs?.machinePath).toMatch(/^\/node_modules\/@zag-js\/tabs\/dist\//)
  expect(tabs?.ir).toContain("focused")
  expect(tabs?.hook).toContain("function useTabsMachine")
  expect(passes.transform.hooks).toHaveLength(1)
})

test("throws on the panic threshold and reports the diagnostic in the pass dumps", () => {
  const empty = new Compiler({})
  expect(() => empty.transform(tabsApp, "/src/App.tsx", { panicThreshold: "all" })).toThrow(
    /^\/src\/App\.tsx:5:\d+ error\[unresolved-machine\]/,
  )
  const [tabs] = empty.passes(tabsApp, "/src/App.tsx").machines
  expect(tabs?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["unresolved-machine"])
  expect(tabs?.ir).toBeUndefined()
})
