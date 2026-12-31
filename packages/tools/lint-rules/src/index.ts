import { eslintCompatPlugin } from "@oxlint/plugins"

import { partsWithRoot } from "./rules/parts-with-root.ts"

export default eslintCompatPlugin({
  meta: { name: "@isbatak" },
  rules: { "parts-with-root": partsWithRoot },
})
