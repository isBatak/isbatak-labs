import solid from "@solidjs/vite-plugin"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: "react", environment: "jsdom", globals: true, include: ["tests/*.test.tsx"] },
      },
      {
        plugins: [solid()],
        test: {
          name: "solid",
          environment: "jsdom",
          globals: true,
          include: ["tests/solid/*.test.tsx"],
          server: { deps: { inline: [/@zag-js/, /solid/] } },
        },
      },
      {
        test: { name: "vue", environment: "jsdom", globals: true, include: ["tests/vue/*.test.ts"] },
      },
      {
        test: { name: "web", environment: "jsdom", globals: true, include: ["tests/web/*.test.ts"] },
      },
      {
        test: { name: "solid-server", environment: "node", globals: true, include: ["tests/solid/*.test.ts"] },
      },
    ],
  },
})
