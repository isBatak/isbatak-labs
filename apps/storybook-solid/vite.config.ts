import solid from "@solidjs/vite-plugin"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  resolve: {
    alias: { "styled-system": fromRoot("../compositions/styled-system") },
  },
  plugins: [solid()],
})
