import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "components",
          environment: "jsdom",
          include: ["tests/*.test.ts"],
          server: { deps: { inline: [/@isbatak/] } },
        },
      },
      {
        test: { name: "node", environment: "node", include: ["src/**/*.node.spec.ts"] },
      },
    ],
  },
})
