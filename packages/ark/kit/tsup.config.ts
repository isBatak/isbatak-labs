import { readdirSync } from "node:fs"
import { defineConfig } from "tsup"

export default defineConfig({
  clean: true,
  dts: true,
  entry: {
    ...Object.fromEntries(
      readdirSync("src/core").map((file) => [`core/${file.replace(".ts", "")}`, `src/core/${file}`]),
    ),
    "react/index": "src/react/index.ts",
    "react/factory": "src/react/factory.ts",
    "solid/index": "src/solid/index.ts",
    "vue/index": "src/vue/index.ts",
    "web/index": "src/web/index.ts",
  },
  target: "es2020",
  format: ["esm", "cjs"],
  external: [
    "react",
    "@zag-js/react",
    "solid-js",
    "@solidjs/web",
    "@zag-js/solid",
    "@zag-js/vanilla",
    "vue",
    "@zag-js/vue",
  ],
})
