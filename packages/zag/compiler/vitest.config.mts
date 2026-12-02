import { realpathSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname } from "node:path"

import { playwright } from "@vitest/browser-playwright"
import { transformSync } from "oxc-transform-react"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

import { hookModulePrefix, type HookStrategy, type MemoMode } from "./src/index.ts"
import { sharedPackages, zagCompiler } from "./src/unplugin.ts"

const compiledQuery = /[?&]zag=compiled(?:&|$)/

const arkModule = /\/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?@ark-ui\/react\/(.+?)(?:\?|$)/

const arkCaliperRoot = `${realpathSync(dirname(createRequire(import.meta.url).resolve("@isbatak/ark-caliper/package.json")))}/`

const handledModule = (id: string) => {
  const ark = arkModule.exec(id)
  if (ark) return ark[1]
  const [path] = id.split("?")
  if (path?.startsWith(arkCaliperRoot)) return `@isbatak/ark-caliper/${path.slice(arkCaliperRoot.length)}`
  return undefined
}

const withCompiledQuery = (id: string) => `${id}${id.includes("?") ? "&" : "?"}zag=compiled`

const compiledMarker = (module: string) =>
  `\n;(globalThis.__zagCompiledModules ??= new Set()).add(${JSON.stringify(module)});\n`

const hookModuleMarker = (id: string) =>
  `\n;(globalThis.__zagHookModules ??= new Set()).add(${JSON.stringify(id.split("?")[0])});\n`

const reactCompiledMarker = (id: string) =>
  `\n;(globalThis.__zagReactCompiledModules ??= new Set()).add(${JSON.stringify(id)});\n`

const scriptLang = (path: string) => {
  const lang = /\.([cm]?)([jt]sx?)$/.exec(path)?.[2]
  if (lang === "js" || lang === "jsx" || lang === "ts" || lang === "tsx") return lang
  return undefined
}

const reactCompilerStep = (rewritten: Set<string>): Plugin => ({
  name: "zag-compiler:react-compiler",
  enforce: "pre",
  transform(code, id) {
    const hookModule = id.startsWith(`\0${hookModulePrefix}`)
    if (!hookModule && !compiledQuery.test(id)) return null
    const library = id.includes("/node_modules/")
    if (library && !rewritten.has(id)) return null
    const [path = id] = id.split("?")
    const lang = scriptLang(path)
    if (!lang) return null
    const result = transformSync(path, code, {
      lang,
      jsx: "preserve",
      sourcemap: true,
      reactCompiler: library
        ? { panicThreshold: "none", sources: [path] }
        : { panicThreshold: "all_errors", reportDiagnostics: true, sources: [path] },
    })
    if (result.fatal || result.errors.length > 0) {
      this.error(`React Compiler failed on ${id}: ${result.errors.map((error) => error.message).join("; ")}`)
    }
    const marked = hookModule ? path.slice(1) : (handledModule(id) ?? path.split("/").at(-1) ?? path)
    return { code: result.code + reactCompiledMarker(marked), map: result.map }
  },
})

const compiledVariant = (hookStrategy: HookStrategy, memo: MemoMode): Plugin[] => {
  const [plugin, memoCheck] = zagCompiler.vite({ panicThreshold: "all", hookStrategy, memo })
  if (!plugin || !memoCheck) throw new Error("zag-compiler returned no plugin and memo check")
  const { transform, resolveId, load } = plugin
  if (!transform || typeof transform !== "object") throw new Error("zag-compiler has no transform object hook")
  if (!resolveId || typeof resolveId !== "object") throw new Error("zag-compiler has no resolveId object hook")
  if (!load || typeof load !== "object") throw new Error("zag-compiler has no load object hook")
  const rewritten = new Set<string>()
  const variant: Plugin = {
    name: "zag-compiler:compiled-variant",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (source.startsWith(hookModulePrefix)) return resolveId.handler.call(this, source, importer, options)
      if (!importer || !compiledQuery.test(importer)) return null
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
      if (!resolved || resolved.external || !handledModule(resolved.id) || compiledQuery.test(resolved.id)) {
        return resolved
      }
      return { ...resolved, id: withCompiledQuery(resolved.id) }
    },
    async load(id, options) {
      if (!id.startsWith(`\0${hookModulePrefix}`)) return null
      const result = await load.handler.call(this, id, options)
      if (!result || typeof result !== "object") throw new Error(`${id} loaded no code`)
      return { ...result, code: result.code + hookModuleMarker(id.slice(1)) }
    },
    async transform(code, id, options) {
      if (!compiledQuery.test(id)) return null
      const result = await transform.handler.call(this, code, id, options)
      const handled = handledModule(id)
      if (result) rewritten.add(id)
      if (handled) {
        if (!result || typeof result !== "object" || typeof result.code !== "string") return null
        return { ...result, code: result.code + compiledMarker(handled) }
      }
      if (!result && !/from "@(?:ark-ui\/react|isbatak\/ark-)/.test(code)) {
        this.error(`${id} has no call site the zag compiler rewrites and imports no Ark components`)
      }
      return result
    },
  }
  return memo === "compiler" ? [variant, reactCompilerStep(rewritten), memoCheck] : [variant, memoCheck]
}

const hookStrategies: HookStrategy[] = ["call-site", "shared"]

const memoModes: MemoMode[] = ["manual", "compiler"]

const modes = hookStrategies.flatMap((hookStrategy) => memoModes.map((memo) => ({ hookStrategy, memo })))

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          globals: true,
          include: ["tests/*.test.ts"],
        },
      },
      ...modes.map(({ hookStrategy, memo }) => ({
        plugins: compiledVariant(hookStrategy, memo),
        oxc: { jsx: { runtime: "automatic" } },
        optimizeDeps: {
          include: [
            "react",
            "react-dom",
            "react-dom/client",
            "react/jsx-dev-runtime",
            "react/jsx-runtime",
            "react/compiler-runtime",
            "@zag-js/react",
            "@zag-js/tabs",
            "@zag-js/popover",
            "@zag-js/accordion",
            "@zag-js/collapsible",
            "@zag-js/checkbox",
            "@zag-js/switch",
            "@zag-js/toggle-group",
            "@zag-js/dialog",
            "@zag-js/select",
            "@zag-js/menu",
            "@zag-js/combobox",
          ],
          exclude: ["@ark-ui/react", ...sharedPackages],
        },
        test: {
          name: `browser (${hookStrategy}, memo ${memo})`,
          provide: { hookStrategy, memo },
          globals: true,
          include: ["tests/browser/**/*.test.tsx"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      })),
    ],
  },
})
