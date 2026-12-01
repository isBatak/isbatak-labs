import { playwright } from "@vitest/browser-playwright"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

import { zagCompiler } from "./src/unplugin.ts"

const compiledQuery = /[?&]zag=compiled(?:&|$)/

const compiledVariant = (): Plugin => {
  const plugin = zagCompiler.vite({ panicThreshold: "all" })
  const transform = plugin.transform
  if (!transform || typeof transform !== "object") throw new Error("zag-compiler has no transform object hook")
  return {
    name: "zag-compiler:compiled-variant",
    enforce: "pre",
    async transform(code, id, options) {
      if (!compiledQuery.test(id)) return null
      const result = await transform.handler.call(this, code, id, options)
      if (!result) this.error(`${id} has no call site the zag compiler rewrites`)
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
          include: ["react", "react-dom", "react-dom/client", "react/jsx-dev-runtime", "@zag-js/react", "@zag-js/tabs"],
        },
        test: {
          name: "browser",
          globals: true,
          include: ["tests/browser/**/*.test.tsx"],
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
