import { fileURLToPath } from "node:url"

import { transform, version } from "../src/index.ts"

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

const bailoutApp = app(`let service = useMachine(tabs.machine, { id: "é" });
  const api = tabs.connect(service, normalizeProps);`)

test("loads the native binding", () => {
  expect(version()).toBe("0.0.0")
})

test("rewrites a raw tabs call site to the generated hook with a source map", () => {
  const result = transform(tabsApp, id)
  expect(result.diagnostics).toEqual([])
  expect(result.code).toContain("function useTabsMachine(")
  expect(result.code).toContain(`useTabsMachine({ id: "t", defaultValue: "a" }, normalizeProps)`)
  const map = JSON.parse(result.map ?? "null") as { sources: string[]; sourcesContent: string[] }
  expect(map.sources).toEqual([id])
  expect(map.sourcesContent).toEqual([tabsApp])
})

test("returns no hook modules under the default call-site strategy", () => {
  expect(transform(tabsApp, id).hooks).toEqual([])
  expect(transform(tabsApp, id, { hookStrategy: "call-site" }).hooks).toEqual([])
})

test("imports a shared hook module with its own source map under hookStrategy shared", () => {
  const result = transform(tabsApp, id, { hookStrategy: "shared" })
  expect(result.diagnostics).toEqual([])
  expect(result.hooks).toHaveLength(1)
  const [hook] = result.hooks
  expect(hook.id).toMatch(/^zag:hook\/tabs\.js\?spec=[0-9a-f]{16}$/)
  expect(result.code).toContain(`import { useTabsMachine } from "${hook.id}";`)
  expect(result.code).not.toContain("function useTabsMachine(")
  expect(hook.code).toContain("export function useTabsMachine(")
  const map = JSON.parse(hook.map) as { sources: string[]; sourcesContent: string[] }
  expect(map.sources).toEqual(["zag:hook/tabs.js"])
  expect(map.sourcesContent[0]).toContain("export function useTabsMachine(")
  expect(transform(tabsApp, `${id}?v=2`, { hookStrategy: "shared" }).hooks[0].id).toBe(hook.id)
})

test("rejects an unknown hook strategy", () => {
  expect(() => transform(tabsApp, id, { hookStrategy: "inline" as "shared" })).toThrow(
    expect.objectContaining({ code: "InvalidArg" }),
  )
})

test("names the generated hook functions in the module and in each shared hook module", () => {
  expect(transform(tabsApp, id).hookFunctions).toEqual(["useTabsMachine"])
  const shared = transform(tabsApp, id, { hookStrategy: "shared" })
  expect(shared.hookFunctions).toEqual([])
  expect(shared.hooks.map((hook) => hook.name)).toEqual(["useTabsMachine"])
})

test("leaves memoisation to React Compiler under memo compiler", () => {
  const manual = transform(tabsApp, id)
  expect(manual.code).toContain("useMemo(() => createScope(")
  expect(manual.code).toContain("const [[send")
  const compiler = transform(tabsApp, id, { memo: "compiler" })
  expect(compiler.diagnostics).toEqual([])
  expect(compiler.code).toContain("const scope = createScope(")
  expect(compiler.code).not.toMatch(/useMemo|useCallback|const \[\[/)
  expect(compiler.hookFunctions).toEqual(["useTabsMachine"])
  const shared = transform(tabsApp, id, { hookStrategy: "shared", memo: "compiler" })
  expect(shared.hooks[0].code).not.toMatch(/useMemo|useCallback|const \[\[/)
  expect(shared.hooks[0].id).not.toBe(transform(tabsApp, id, { hookStrategy: "shared" }).hooks[0].id)
})

test("rejects an unknown memo mode", () => {
  expect(() => transform(tabsApp, id, { memo: "auto" as "manual" })).toThrow(
    expect.objectContaining({ code: "InvalidArg", message: expect.stringContaining(`invalid memo "auto"`) }),
  )
})

test("strips the query from the module id", () => {
  const result = transform(tabsApp, `${id}?v=1`)
  expect(result.diagnostics).toEqual([])
  expect(result.code).toContain("function useTabsMachine(")
})

test("returns unchanged modules without a map", () => {
  const source = "export const a = 1;\n"
  const result = transform(source, id)
  expect(result.code).toBe(source)
  expect(result.map).toBeUndefined()
  expect(result.diagnostics).toEqual([])
})

test("reports bailouts with UTF-16 offsets, a 1-based line and a 0-based column", () => {
  const result = transform(bailoutApp, id)
  expect(result.code).toBe(bailoutApp)
  expect(result.map).toBeUndefined()
  const start = bailoutApp.indexOf("useMachine(tabs.machine")
  const end = bailoutApp.indexOf(")", bailoutApp.indexOf("é")) + 1
  expect(result.diagnostics).toEqual([
    {
      code: "unsupported-construct",
      severity: "error",
      message: expect.stringContaining("useMachine result that is not assigned to a const"),
      start,
      end,
      line: 5,
      column: start - bailoutApp.lastIndexOf("\n", start) - 1,
    },
  ])
})

test("keeps bailouts as diagnostics below the panic threshold", () => {
  expect(transform(bailoutApp, id, { panicThreshold: "none" }).diagnostics).toHaveLength(1)
  expect(transform(bailoutApp, id, { panicThreshold: "critical" }).diagnostics).toHaveLength(1)
})

test("throws on the first diagnostic at the panic threshold", () => {
  expect(() => transform(bailoutApp, id, { panicThreshold: "all" })).toThrow(
    expect.objectContaining({
      code: "zag-compiler/unsupported-construct",
      message: expect.stringMatching(/App\.tsx:5:\d+ error\[unsupported-construct\] .*not assigned to a const/),
    }),
  )
})

test("never throws on opt-out warnings", () => {
  const source = `"use no zag";\n${tabsApp}`
  const result = transform(source, id, { panicThreshold: "all" })
  expect(result.code).toBe(source)
  expect(result.diagnostics.map((diagnostic) => diagnostic.severity)).toEqual(["warning"])
})

test("reports an escaping api as an info diagnostic that never panics", () => {
  const source = tabsApp.replace("return <div {...api.getRootProps()} />;", "return api;")
  const result = transform(source, id, { panicThreshold: "all" })
  expect(result.code).toContain("function useTabsMachine(")
  const start = source.indexOf("api;")
  expect(result.diagnostics).toEqual([
    {
      code: "api-escape",
      severity: "info",
      message:
        "@zag-js/tabs: api is returned from Tabs, so it escapes and its prop getters stay behind the generated hook",
      start,
      end: start + 3,
      line: 7,
      column: 9,
    },
  ])
})

test("rejects an unknown panic threshold", () => {
  expect(() => transform(tabsApp, id, { panicThreshold: "sometimes" as "all" })).toThrow(
    expect.objectContaining({ code: "InvalidArg" }),
  )
})
