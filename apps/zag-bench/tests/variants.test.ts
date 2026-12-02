import { fileURLToPath } from "node:url"

import { build, type Rollup } from "vite"

import { variantSetups, variants, type Variant } from "../src/variants.ts"

const root = fileURLToPath(new URL("..", import.meta.url))

const buildVariant = async (variant: Variant) => {
  const diagnostics: string[] = []
  const output = (await build({
    root,
    mode: variant,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      rolldownOptions: {
        onLog: (_level, log) => {
          if (log.plugin === "zag-compiler" || log.plugin === "vite:react-compiler") diagnostics.push(log.message)
        },
      },
    },
  })) as Rollup.RollupOutput
  const code = output.output.map((chunk) => (chunk.type === "chunk" ? chunk.code : "")).join("\n")
  return { code, diagnostics }
}

const callSiteHooks = {
  Tabs: 3,
  Popover: 3,
  Tooltip: 3,
  Accordion: 2,
  Checkbox: 2,
  Switch: 2,
  ToggleGroup: 2,
  Menu: 2,
  Select: 2,
  Combobox: 2,
  Dialog: 2,
}

const sharedHooks = {
  Tabs: 1,
  Popover: 1,
  Tooltip: 1,
  Accordion: 1,
  Checkbox: 1,
  Switch: 1,
  ToggleGroup: 1,
  Menu: 2,
  Select: 1,
  Combobox: 1,
  Dialog: 1,
}

const appHooks = 14

const memoisedHooks = (code: string) =>
  code.match(
    /function use\w+Machine(?:\$\d+)?\([^)]*\)\s*\{\s*const \$ = \(0, import_compiler_runtime\.c\)\(\d+\);/g,
  ) ?? []

test.each(variants)("builds the %s variant with the matching compilers", async (variant) => {
  const { zag, reactCompiler } = variantSetups[variant]
  const { code, diagnostics } = await buildVariant(variant)
  expect(diagnostics).toEqual(
    zag
      ? [
          "info[api-escape] @zag-js/combobox: api is passed to <OwnerItem> as api, so it escapes and its prop getters stay behind the generated hook",
        ]
      : [],
  )
  expect(code).toContain(`dataset.variant = ${JSON.stringify(variant)}`)
  const machineHooks = zag?.hookStrategy === "shared" ? sharedHooks : callSiteHooks
  for (const [machine, count] of Object.entries(machineHooks)) {
    const hooks = code.match(new RegExp(`function use${machine}Machine(?:\\$\\d+)?\\(`, "g")) ?? []
    expect(hooks.length, `use${machine}Machine per ${zag?.hookStrategy ?? "runtime"} module`).toBe(zag ? count : 0)
  }
  const generated = code.match(/function use\w+Machine(?:\$\d+)?\(/g) ?? []
  const everyHookMemoised =
    zag !== undefined && reactCompiler && (zag.memo === "compiler" || zag.hookStrategy === "shared")
  const memoised = everyHookMemoised ? generated.length : zag && reactCompiler ? appHooks : 0
  expect(memoisedHooks(code), "generated hooks React Compiler memoised").toHaveLength(memoised)
  expect(code.match(/var layerStack = /g), "one shared dismissable layer stack").toHaveLength(1)
  expect(/function usePresenceMachine\(/.test(code)).toBe(zag !== undefined)
  expect(/function useMachine\(/.test(code)).toBe(zag === undefined)
  expect(code.match(/= createStore\(/g), "one shared tooltip store").toHaveLength(1)
  expect(code.includes("import_compiler_runtime.c)(")).toBe(reactCompiler)
})

test("rejects an unknown mode", async () => {
  await expect(build({ root, mode: "production", logLevel: "silent" })).rejects.toThrow(
    'Unknown zag-bench variant "production"',
  )
})
