import { fileURLToPath } from "node:url"

import { build } from "vite"

import { variants as allVariants, type Variant } from "../src/variants.ts"

const root = fileURLToPath(new URL("..", import.meta.url))

export const defaultOutDir = (variant: Variant) => `dist/${variant}`

export async function buildVariants(
  variants: readonly Variant[] = allVariants,
  outDir: (variant: Variant) => string = defaultOutDir,
) {
  for (const variant of variants) {
    await build({ root, mode: variant, logLevel: "warn", build: { outDir: outDir(variant) } })
    console.log(`Built ${outDir(variant)}`)
  }
}
