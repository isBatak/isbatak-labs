import type { HookStrategy, MemoMode } from "@isbatak/zag-compiler"
import { zagCompiler } from "@isbatak/zag-compiler/unplugin"
import react from "@vitejs/plugin-react"
import { transformSync } from "oxc-transform-react"
import type { Plugin, PluginOption } from "vite"

export const variants = [
  "runtime",
  "rc",
  "zag",
  "zag-rc",
  "zag-shared",
  "zag-shared-rc",
  "zag-rc-nomemo",
  "zag-shared-rc-nomemo",
] as const

export type Variant = (typeof variants)[number]

export const isVariant = (mode: string): mode is Variant => (variants as readonly string[]).includes(mode)

export interface ZagSetup {
  hookStrategy: HookStrategy
  memo: MemoMode
}

export interface VariantSetup {
  zag?: ZagSetup
  reactCompiler: boolean
}

export const variantSetups: Record<Variant, VariantSetup> = {
  runtime: { reactCompiler: false },
  rc: { reactCompiler: true },
  zag: { zag: { hookStrategy: "call-site", memo: "manual" }, reactCompiler: false },
  "zag-rc": { zag: { hookStrategy: "call-site", memo: "manual" }, reactCompiler: true },
  "zag-shared": { zag: { hookStrategy: "shared", memo: "manual" }, reactCompiler: false },
  "zag-shared-rc": { zag: { hookStrategy: "shared", memo: "manual" }, reactCompiler: true },
  "zag-rc-nomemo": { zag: { hookStrategy: "call-site", memo: "compiler" }, reactCompiler: true },
  "zag-shared-rc-nomemo": { zag: { hookStrategy: "shared", memo: "compiler" }, reactCompiler: true },
}

const libraryModule = /\/node_modules\//

export const objectHandler = <Handler>(hook: Handler | { handler: Handler } | undefined, name: string): Handler => {
  if (!hook || typeof hook !== "object" || !("handler" in hook)) throw new Error(`zag-compiler has no ${name} hook`)
  return hook.handler
}

const libraryReactCompiler = (rewritten: ReadonlySet<string>): Plugin => ({
  name: "zag-bench:library-react-compiler",
  enforce: "pre",
  transform(code, id) {
    if (!rewritten.has(id)) return null
    const [path = id] = id.split("?")
    const result = transformSync(path, code, {
      lang: "js",
      jsx: "preserve",
      sourcemap: true,
      reactCompiler: { panicThreshold: "none", sources: [path] },
    })
    if (result.fatal)
      this.error(`React Compiler failed on ${id}: ${result.errors.map((error) => error.message).join("; ")}`)
    return result.map ? { code: result.code, map: result.map } : { code: result.code }
  },
})

const zagPlugins = ({ hookStrategy, memo }: ZagSetup): Plugin[] => {
  const [main, memoCheck] = zagCompiler.vite({ panicThreshold: "all", hookStrategy, memo })
  if (!main || !memoCheck) throw new Error("zag-compiler returned no plugin and memo check")
  if (hookStrategy === "shared" || memo === "manual") return [main, memoCheck]
  const transform = main.transform
  const handler = objectHandler(transform, "transform")
  const filter = transform && typeof transform === "object" ? transform.filter : undefined
  const rewritten = new Set<string>()
  const tracked: Plugin = {
    ...main,
    transform: {
      ...(filter ? { filter } : {}),
      async handler(code, id, options) {
        const result = await handler.call(this, code, id, options)
        if (result && libraryModule.test(id)) rewritten.add(id)
        return result
      },
    },
  }
  return [tracked, libraryReactCompiler(rewritten), memoCheck]
}

export const variantPlugins = (variant: Variant): PluginOption[] => {
  const { zag, reactCompiler } = variantSetups[variant]
  return [zag && zagPlugins(zag), react(reactCompiler ? { compiler: { panicThreshold: "all_errors" } } : {})]
}
