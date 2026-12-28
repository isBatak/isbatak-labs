import { svelte } from "@sveltejs/vite-plugin-svelte"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [svelte({ configFile: false })],
  resolve: { conditions: ["browser"] },
  test: {
    environment: "jsdom",
    include: ["tests/*.svelte.test.ts", "src/**/*.spec.ts"],
    server: { deps: { inline: [/@isbatak/, /@zag-js\/svelte/, /@ark-ui/] } },
  },
})
