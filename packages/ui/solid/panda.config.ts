import { defineConfig } from "@pandacss/dev"

export default defineConfig({
  designSystem: "@isbatak/panda-ds",
  jsxFramework: "solid",
  include: ["./src/**/*.{ts,tsx}"],
  outdir: "styled-system",
})
