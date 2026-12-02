import zagCompiler from "@isbatak/zag-compiler/vite"
import react from "@vitejs/plugin-react"
import type { PluginOption } from "vite"

export const variants = ["runtime", "rc", "zag", "zag-rc"] as const

export type Variant = (typeof variants)[number]

export const isVariant = (mode: string): mode is Variant => (variants as readonly string[]).includes(mode)

const usesZag = (variant: Variant) => variant === "zag" || variant === "zag-rc"

const usesReactCompiler = (variant: Variant) => variant === "rc" || variant === "zag-rc"

export const variantPlugins = (variant: Variant): PluginOption[] => [
  usesZag(variant) && zagCompiler({ panicThreshold: "all" }),
  react(usesReactCompiler(variant) ? { compiler: { panicThreshold: "all_errors" } } : {}),
]
