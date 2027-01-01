import { defineConfig, type Options } from "tsup"

const shared: Options = {
  clean: true,
  format: ["esm"],
  target: "es2020",
  dts: true,
  external: ["@pandacss/dev"],
}

export default defineConfig([
  {
    ...shared,
    entry: ["src/theme/index.ts", "src/theme/radius.ts"],
    outDir: "dist/theme",
  },
  {
    ...shared,
    entry: ["src/agents/index.ts"],
    outDir: "dist/agents",
  },
])
