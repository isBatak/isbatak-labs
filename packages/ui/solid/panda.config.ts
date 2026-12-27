import { defineConfig } from "@pandacss/dev"

const componentGetter = "get component() {\n          return (mergedProps.as ?? __base__)\n        },"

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
              code: file.code.replace(
                componentGetter,
                `${componentGetter}\n        get children() {\n          return mergedProps.children\n        },`,
              ),
            })),
          })),
      },
    },
  ],
})
