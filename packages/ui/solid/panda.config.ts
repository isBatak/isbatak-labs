import { defineConfig } from "@pandacss/dev"

const htmlPropsLast = "merge(elementProps, () => normalizeHTMLProps(htmlProps), {"
const htmlPropsFirst = "merge(() => normalizeHTMLProps(htmlProps), elementProps, {"

export default defineConfig({
  designSystem: "@isbatak/panda-ds",
  jsxFramework: "solid-v2",
  include: ["./src/**/*.{ts,tsx}"],
  outdir: "styled-system",
  plugins: [
    {
      name: "keep-styled-children",
      hooks: {
        "codegen:prepare": ({ artifacts }) =>
          artifacts.map((artifact) => ({
            ...artifact,
            files: artifact.files.map((file) => ({
              ...file,
              code: file.code.replace(htmlPropsLast, htmlPropsFirst),
            })),
          })),
      },
    },
  ],
})
