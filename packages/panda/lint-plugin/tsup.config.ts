import { defineConfig } from "tsup"

export default defineConfig({
  clean: true,
  dts: true,
  entry: ["src/index.ts"],
  target: "node20",
  format: ["esm", "cjs"],
})
