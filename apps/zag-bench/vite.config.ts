import { defineConfig } from "vite"

import { isVariant, variantPlugins, variants } from "./src/variants.ts"

export default defineConfig(({ mode }) => {
  const variant = mode === "development" ? "runtime" : mode
  if (!isVariant(variant)) throw new Error(`Unknown zag-bench variant "${mode}"; use one of ${variants.join(", ")}`)
  return {
    plugins: variantPlugins(variant),
    resolve: { alias: [{ find: /^react-dom\/client$/, replacement: "react-dom/profiling" }] },
    define: { __VARIANT__: JSON.stringify(variant) },
    build: { outDir: `dist/${variant}`, emptyOutDir: true, chunkSizeWarningLimit: 1000 },
  }
})
