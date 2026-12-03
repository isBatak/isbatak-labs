import { zagCompiler } from "@isbatak/zag-compiler/unplugin"
import react from "@vitejs/plugin-react"
import type { PluginOption } from "vite"

export const variants = ["runtime", "rc", "zag", "zag-rc"] as const

export type Variant = (typeof variants)[number]

export const isVariant = (mode: string): mode is Variant => (variants as readonly string[]).includes(mode)

export interface VariantSetup {
  zag: boolean
  reactCompiler: boolean
}

export const variantSetups: Record<Variant, VariantSetup> = {
  runtime: { zag: false, reactCompiler: false },
  rc: { zag: false, reactCompiler: true },
  zag: { zag: true, reactCompiler: false },
  "zag-rc": { zag: true, reactCompiler: true },
}

export const objectHandler = <Handler>(hook: Handler | { handler: Handler } | undefined, name: string): Handler => {
  if (!hook || typeof hook !== "object" || !("handler" in hook)) throw new Error(`zag-compiler has no ${name} hook`)
  return hook.handler
}

export const variantPlugins = (variant: Variant): PluginOption[] => {
  const { zag, reactCompiler } = variantSetups[variant]
  return [
    zag && zagCompiler.vite({ panicThreshold: "all" }),
    react(reactCompiler ? { compiler: { panicThreshold: "all_errors" } } : {}),
  ]
}
