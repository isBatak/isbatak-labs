import pandacss from "@pandacss/dev/postcss"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { zagFiles } from "./plugins/zag-files.ts"
import { playgroundPackages } from "./src/presets.ts"

export default defineConfig({
  plugins: [react(), zagFiles(playgroundPackages)],
  css: { postcss: { plugins: [pandacss()] } },
  resolve: { alias: [{ find: /^react-dom\/client$/, replacement: "react-dom/profiling" }] },
  optimizeDeps: { exclude: ["@isbatak/zag-compiler"] },
  build: { chunkSizeWarningLimit: 1000 },
})
