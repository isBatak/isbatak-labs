import solid from "@solidjs/vite-plugin"
import { svelte } from "@sveltejs/vite-plugin-svelte"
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
        plugins: [svelte({ configFile: false })],
        resolve: { conditions: ["browser"] },
        test: {
          name: "svelte",
          environment: "jsdom",
          globals: true,
          include: ["tests/svelte/*.svelte.test.ts"],
          server: { deps: { inline: [/@zag-js\/svelte/] } },
        },
      },
      {
        plugins: [svelte({ configFile: false })],
        test: {
          name: "svelte-server",
          environment: "node",
          globals: true,
          include: ["tests/svelte/server.test.ts"],
          server: { deps: { inline: [/@zag-js\/svelte/] } },
        },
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
