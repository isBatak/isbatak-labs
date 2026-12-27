import { esbuildPluginFilePathExtensions } from "esbuild-plugin-file-path-extensions"
import { defineConfig } from "tsup"

export default defineConfig({
  entry: [
    "src/types.ts",
    "src/machine.ts",
    "src/core/**/*.ts",
    "src/react/**/*.ts",
    "src/react/**/*.tsx",
    "src/solid/**/*.ts",
    "src/vue/**/*.ts",
  ],
  format: ["esm", "cjs"],
  target: "es2020",
  dts: true,
  bundle: true,
  esbuildPlugins: [esbuildPluginFilePathExtensions({ esmExtension: "js", cjsExtension: "cjs" })],
})
