import { defineConfig } from "tsup"

export default defineConfig({
  clean: true,
  dts: true,
  entry: { "react/index": "src/react/index.ts", "react/factory": "src/react/factory.ts" },
  target: "es2020",
  format: ["esm", "cjs"],
  external: ["react", "@zag-js/react"],
})
