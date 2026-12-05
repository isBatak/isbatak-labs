import { defineConfig } from "@pandacss/dev"

export default defineConfig({
  designSystem: "@isbatak/panda-ds",
  preflight: true,
  jsxFramework: "react",
  include: [
    "./src/*.{ts,tsx}",
    "../../packages/ui/react/src/components/{box,button,flex,grid,loader,native-select,spinner,tabs,text}/**/*.tsx",
  ],
  exclude: [],
  outdir: "styled-system",
})
