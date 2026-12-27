import solid from "@solidjs/vite-plugin"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [solid()],
        test: {
          name: "components",
          environment: "jsdom",
          include: ["tests/*.test.tsx"],
          server: { deps: { inline: [/@zag-js/, /solid/, /@isbatak/] } },
        },
      },
      {
        test: { name: "node", environment: "node", include: ["src/**/*.node.spec.ts"] },
      },
    ],
  },
})
