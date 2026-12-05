import { realpathSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname } from "node:path"
import { fileURLToPath } from "node:url"

import { playwright } from "@vitest/browser-playwright"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

import { hookModulePrefix } from "./src/index.ts"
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

const fixturesDir = fileURLToPath(new URL("tests/browser/fixtures/", import.meta.url))

const fixtureFile = /\/tests\/browser\/fixtures\/[^/]+\.tsx(?:\?|$)/

const withCompiledQuery = (id: string) => `${id}${id.includes("?") ? "&" : "?"}zag=compiled`

const compiledMarker = (module: string) =>
  `\n;(globalThis.__zagCompiledModules ??= new Set()).add(${JSON.stringify(module)});\n`

const hookModuleMarker = (id: string) =>
  `\n;(globalThis.__zagHookModules ??= new Set()).add(${JSON.stringify(id.split("?")[0])});\n`

const compiledVariant = (): Plugin => {
  const plugin = zagCompiler.vite({ panicThreshold: "all" })
  const { transform, resolveId, load } = plugin
  if (!transform || typeof transform !== "object") throw new Error("zag-compiler has no transform object hook")
  if (!resolveId || typeof resolveId !== "object") throw new Error("zag-compiler has no resolveId object hook")
  if (!load || typeof load !== "object") throw new Error("zag-compiler has no load object hook")
  return {
    name: "zag-compiler:compiled-variant",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (source.startsWith(hookModulePrefix)) return resolveId.handler.call(this, source, importer, options)
      if (!importer || !(compiledQuery.test(importer) || importer.startsWith(`\0${hookModulePrefix}`))) return null
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
      const compiles = handledModule(resolved?.id ?? "") || resolved?.id.startsWith(fixturesDir)
      if (!resolved || resolved.external || !compiles || compiledQuery.test(resolved.id)) {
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
      if (handled) {
        if (!result || typeof result !== "object" || typeof result.code !== "string") return null
        return { ...result, code: result.code + compiledMarker(handled) }
      }
      if (!result && fixtureFile.test(id) && !/from "@(?:ark-ui\/react|isbatak\/ark-)/.test(code)) {
        this.error(`${id} has no call site the zag compiler rewrites and imports no Ark components`)
      }
      return result
    },
  }
}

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
      {
        plugins: [compiledVariant()],
        oxc: { jsx: { runtime: "automatic" } },
        optimizeDeps: {
          include: [
            "react",
            "react-dom",
            "react-dom/client",
            "react/jsx-dev-runtime",
            "react/jsx-runtime",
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
          name: "browser",
          globals: true,
          include: ["tests/browser/**/*.test.tsx"],
          fileParallelism: false,
          retry: 2,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
