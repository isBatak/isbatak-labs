import { fileURLToPath } from "node:url"

import { build, type Rollup } from "vite"

import { variants, type Variant } from "../src/variants.ts"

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

const expected: Record<Variant, { zag: boolean; reactCompiler: boolean }> = {
  runtime: { zag: false, reactCompiler: false },
  rc: { zag: false, reactCompiler: true },
  zag: { zag: true, reactCompiler: false },
  "zag-rc": { zag: true, reactCompiler: true },
}

test.each(variants)("builds the %s variant with the matching compilers", async (variant) => {
  const { code, diagnostics } = await buildVariant(variant)
  expect(diagnostics).toEqual([])
  expect(code).toContain(`dataset.variant = ${JSON.stringify(variant)}`)
  expect(/function useTabsMachine\(/.test(code)).toBe(expected[variant].zag)
  expect(/function useMachine\(/.test(code)).toBe(!expected[variant].zag)
  expect(code.includes("import_compiler_runtime.c)(")).toBe(expected[variant].reactCompiler)
})

test("rejects an unknown mode", async () => {
  await expect(build({ root, mode: "production", logLevel: "silent" })).rejects.toThrow(
    'Unknown zag-bench variant "production"',
  )
})
