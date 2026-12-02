import { fileURLToPath } from "node:url"

import { build } from "vite"

import { variants } from "../src/variants.ts"

const root = fileURLToPath(new URL("..", import.meta.url))

for (const variant of variants) {
  await build({ root, mode: variant, logLevel: "warn" })
  console.log(`Built dist/${variant}`)
}
