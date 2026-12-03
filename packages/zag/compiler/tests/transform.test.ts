import { fileURLToPath } from "node:url"

import { transform, version, type ModuleManifestProvider } from "../src/index.ts"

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

test("rewrites a raw tabs call site to an imported shared hook module and inlines its prop getters, each with a source map", () => {
  const result = transform(tabsApp, id)
  expect(result.diagnostics).toEqual([])
  expect(result.hooks).toHaveLength(1)
  const [hook] = result.hooks
  expect(hook.id).toMatch(/^zag:hook\/tabs\.js\?spec=[0-9a-f]{16}$/)
  expect(hook.name).toBe("useTabsMachine")
  expect(result.code).toContain(`import { useTabsMachine, parts, dataAttr } from "${hook.id}";`)
  expect(result.code).toContain(`useTabsMachine({ id: "t", defaultValue: "a" }, normalizeProps)`)
  expect(result.code).toContain("const { scope, props2, focused } = service;")
  expect(result.code).toContain("<div {...(normalizeProps.element({")
  expect(result.code).not.toContain("api.")
  expect(result.code).not.toContain("function useTabsMachine(")
  const map = JSON.parse(result.map ?? "null") as { sources: string[]; sourcesContent: string[] }
  expect(map.sources).toEqual([id])
  expect(map.sourcesContent).toEqual([tabsApp])
  expect(hook.code).toContain("export function useTabsMachine(")
  expect(hook.code).toContain("useMemo(() => createScope(")
  expect(hook.code).toContain("const [[send")
  expect(hook.code).toContain("export { ")
  const hookMap = JSON.parse(hook.map) as { sources: string[]; sourcesContent: string[] }
  expect(hookMap.sources).toEqual(["zag:hook/tabs.js"])
  expect(hookMap.sourcesContent[0]).toContain("export function useTabsMachine(")
})

test("follows barrels to the machine package and lists them as dependencies", () => {
  const barrels = fileURLToPath(new URL("browser/fixtures/barrels/", import.meta.url))
  const fixture = fileURLToPath(new URL("browser/fixtures/tabs-barrel.tsx", import.meta.url))
  const source = `import { normalizeProps, useMachine } from "./barrels/index.ts";
import * as tabs from "./barrels/tabs.ts";

export function Tabs() {
  const service = useMachine(tabs.machine, { id: "t", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);
  return <div {...api.getRootProps()} />;
}
`
  const result = transform(source, fixture)
  expect(result.diagnostics).toEqual([])
  expect(result.hooks.map((hook) => hook.id)).toEqual(transform(tabsApp, id).hooks.map((hook) => hook.id))
  expect(result.code).not.toContain("useMachine(")
  expect(result.dependencies).toEqual([`${barrels}index.ts`, `${barrels}react.ts`, `${barrels}tabs.ts`])
  expect(transform(tabsApp, id).dependencies).toEqual([])
})

test("strips the query from the module id", () => {
  const result = transform(tabsApp, `${id}?v=1`)
  expect(result.diagnostics).toEqual([])
  expect(result.hooks[0].id).toBe(transform(tabsApp, id).hooks[0].id)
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
  expect(result.code).toContain("useTabsMachine(")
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

const tabsManifest: ModuleManifestProvider = {
  "@ark-ui/react": {
    kind: "object",
    properties: {
      Tabs: {
        kind: "object",
        properties: {
          Root: { kind: "root", machine: "@zag-js/tabs", contextHook: "useTabsContext" },
          Trigger: {
            kind: "part",
            contextHook: "useTabsContext",
            propGetter: "getTriggerProps",
            getterArgs: ["value", "disabled"],
          },
        },
      },
      useTabsContext: { kind: "hook", machine: "@zag-js/tabs" },
    },
  },
}

test("takes a module manifest provider without changing Phase 1 output", () => {
  expect(transform(tabsApp, id, { moduleManifestProvider: tabsManifest })).toEqual(transform(tabsApp, id))
})

test("rejects a malformed module manifest provider", () => {
  const broken = {
    "@ark-ui/react": {
      kind: "object",
      properties: { Trigger: { kind: "part", contextHook: "useTabsContext", propGetter: "getTriggerProps" } },
    },
  } satisfies ModuleManifestProvider
  expect(() => transform(tabsApp, id, { moduleManifestProvider: broken })).toThrow(
    expect.objectContaining({
      code: "InvalidArg",
      message:
        'moduleManifestProvider["@ark-ui/react"]: Trigger reads context hook useTabsContext, which no { kind: "hook" } entry declares',
    }),
  )
  expect(() =>
    transform(tabsApp, id, { moduleManifestProvider: { x: { kind: "widget" } } as unknown as ModuleManifestProvider }),
  ).toThrow(expect.objectContaining({ code: "InvalidArg", message: expect.stringContaining("unknown variant") }))
})
