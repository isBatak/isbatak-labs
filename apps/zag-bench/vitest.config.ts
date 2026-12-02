import { hookModulePrefix } from "@isbatak/zag-compiler"
import { zagCompiler } from "@isbatak/zag-compiler/unplugin"
import { transformSync } from "oxc-transform-react"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

import { objectHandler, variants, variantSetups, type Variant, type ZagSetup } from "./src/variants.ts"

const microVariant = (id: string): Variant | undefined => {
  const variant = /[?&]variant=([a-z-]+)&micro$/.exec(id)?.[1]
  return variants.find((candidate) => candidate === variant)
}

const variantQuery = (variant: Variant) => `&variant=${variant}&micro`

const scriptLang = (path: string) => (path.endsWith(".tsx") ? "tsx" : path.endsWith(".ts") ? "ts" : "js")

const zagVariant = (variant: Variant, setup: ZagSetup): Plugin[] => {
  const [main, memoCheck] = zagCompiler.vite({ panicThreshold: "all", ...setup })
  if (!main || !memoCheck) throw new Error("zag-compiler returned no plugin and memo check")
  const transform = objectHandler(main.transform, "transform")
  const resolveId = objectHandler(main.resolveId, "resolveId")
  const load = objectHandler(main.load, "load")
  const check = objectHandler(memoCheck.transform, "memo check transform")
  const query = variantQuery(variant)
  return [
    {
      name: `zag-bench:micro-${variant}`,
      enforce: "pre",
      async resolveId(source, importer, options) {
        if (!source.startsWith(hookModulePrefix) || !importer || microVariant(importer) !== variant) return null
        const resolved = await resolveId.call(this, source, importer, options)
        return typeof resolved === "string" ? `${resolved}${query}` : resolved
      },
      load(id, options) {
        if (!id.startsWith(`\0${hookModulePrefix}`) || microVariant(id) !== variant) return null
        return load.call(this, id.slice(0, -query.length), options)
      },
      async transform(code, id, options) {
        if (microVariant(id) !== variant || id.startsWith("\0")) return null
        const result = await transform.call(this, code, id, options)
        if (!result) this.error(`${id} has no call site the zag compiler rewrites`)
        return result
      },
    },
    {
      name: `zag-bench:micro-${variant}-memo-check`,
      enforce: "post",
      transform(code, id, options) {
        if (microVariant(id) !== variant) return null
        return check.call(this, code, id.startsWith("\0") ? id.slice(0, -query.length) : id, options)
      },
    },
  ]
}

const reactCompilerStep: Plugin = {
  name: "zag-bench:micro-react-compiler",
  enforce: "pre",
  transform(code, id) {
    const variant = microVariant(id)
    if (!variant || !variantSetups[variant].reactCompiler) return null
    const [path = id] = id.split("?")
    const result = transformSync(path, code, {
      lang: scriptLang(path),
      jsx: "preserve",
      sourcemap: true,
      reactCompiler: { panicThreshold: "all_errors", reportDiagnostics: true, sources: [path] },
    })
    if (result.fatal || result.errors.length > 0) {
      this.error(`React Compiler failed on ${id}: ${result.errors.map((error) => error.message).join("; ")}`)
    }
    return result.map ? { code: result.code, map: result.map } : { code: result.code }
  },
}

const microPlugins = (): Plugin[] => [
  ...variants.flatMap((variant) => {
    const { zag } = variantSetups[variant]
    return zag ? zagVariant(variant, zag) : []
  }),
  reactCompilerStep,
]

export default defineConfig({
  test: {
    globals: true,
    testTimeout: 60_000,
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/**/*.test.{ts,tsx}"] } },
      {
        extends: true,
        plugins: microPlugins(),
        oxc: { jsx: { runtime: "automatic", development: false } },
        test: {
          name: "micro",
          fsModuleCache: false,
          include: ["bench/micro/**/*.test.ts"],
          environment: "jsdom",
          env: { NODE_ENV: "production" },
          setupFiles: ["bench/micro/setup.ts"],
          environmentOptions: { jsdom: { pretendToBeVisual: true } },
          benchmark: { include: ["bench/micro/**/*.bench.ts"] },
        },
      },
    ],
  },
})
