import react from "@vitejs/plugin-react"
import { readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/**
 * Prebundling keeps one copy per package name, which would swap versions between the components on `zag-next` and the
 * packages still on the default catalog.
 */
const zagPackages = readdirSync(fromRoot("../../node_modules/.pnpm/node_modules/@zag-js")).map(
  (name) => `@zag-js/${name}`,
)

export default defineConfig({
  resolve: {
    alias: { "styled-system": fromRoot("../compositions/styled-system") },
  },
  optimizeDeps: { exclude: ["@ark-ui/react", ...zagPackages] },
  plugins: [react()],
})
