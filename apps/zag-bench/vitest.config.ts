import { zagCompiler } from "@isbatak/zag-compiler/unplugin"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

const compiledQuery = /[?&]zag=compiled(?:&|$)/

const compiledVariant = (): Plugin => {
  const [plugin] = zagCompiler.vite({ panicThreshold: "all" })
  const transform = plugin?.transform
  if (!transform || typeof transform !== "object") throw new Error("zag-compiler has no transform object hook")
  return {
    name: "zag-bench:compiled-variant",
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
    globals: true,
    testTimeout: 60_000,
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/**/*.test.{ts,tsx}"] } },
      {
        extends: true,
        plugins: [compiledVariant()],
        oxc: { jsx: { runtime: "automatic", development: false } },
        test: {
          name: "micro",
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
