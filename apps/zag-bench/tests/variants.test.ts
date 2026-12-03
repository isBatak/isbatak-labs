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

const sharedHooks = {
  Tabs: 2,
  Popover: 2,
  Tooltip: 2,
  Accordion: 2,
  Checkbox: 2,
  Switch: 2,
  ToggleGroup: 2,
  Menu: 2,
  Select: 2,
  Combobox: 1,
  Dialog: 2,
}

const memoisedHooks = (code: string) =>
  code.match(
    /function use\w+Machine(?:\$\d+)?\([^)]*\)\s*\{\s*const \$ = \(0, import_compiler_runtime\.c\)\(\d+\);/g,
  ) ?? []

test.each(variants)("builds the %s variant with the matching compilers", async (variant) => {
  const { zag, reactCompiler } = variantSetups[variant]
  const { code, diagnostics } = await buildVariant(variant)
  expect(diagnostics.toSorted()).toEqual(
    zag
      ? [
          "info[api-escape] @zag-js/combobox: api is passed to <OwnerItem> as api, so it escapes and its prop getters stay behind the generated hook",
          "info[context-escape] @ark-ui/react/combobox: the context of <Combobox.Root> is read by <Combobox.Empty>, so it escapes and its parts keep reading context",
        ]
      : [],
  )
  expect(code).toContain(`dataset.variant = ${JSON.stringify(variant)}`)
  const hookCounts = Object.fromEntries(
    Object.keys(sharedHooks).map((machine) => [
      machine,
      (code.match(new RegExp(`function use${machine}Machine(?:\\$\\d+)?\\(`, "g")) ?? []).length,
    ]),
  )
  expect(hookCounts, "shared hook modules per machine").toEqual(
    Object.fromEntries(Object.entries(sharedHooks).map(([machine, count]) => [machine, zag ? count : 0])),
  )
  const generated = code.match(/function use\w+Machine(?:\$\d+)?\(/g) ?? []
  const memoised = zag && reactCompiler ? generated.length : 0
  expect(memoisedHooks(code), "generated hooks React Compiler memoised").toHaveLength(memoised)
  expect(code.match(/var layerStack = /g), "one shared dismissable layer stack").toHaveLength(1)
  expect(/function usePresenceMachine\(/.test(code)).toBe(zag)
  expect(/function useMachine\(/.test(code)).toBe(!zag)
  expect(code.match(/= createStore\(/g), "one shared tooltip store").toHaveLength(1)
  expect(code.includes("import_compiler_runtime.c)(")).toBe(reactCompiler)
})

test("rejects an unknown mode", async () => {
  await expect(build({ root, mode: "production", logLevel: "silent" })).rejects.toThrow(
    'Unknown zag-bench variant "production"',
  )
})
