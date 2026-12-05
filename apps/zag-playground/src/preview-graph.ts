import type { Files, TransformResult } from "@isbatak/zag-compiler/wasm"
import { init, parse } from "es-module-lexer"

import { inputPath } from "./compile.ts"
import type { TransformReact } from "./react-compiler.ts"

export const hostSpecifiers = ["react", "react/jsx-runtime", "react-dom", "@floating-ui/dom", "proxy-compare"]

export const sides = ["runtime", "compiled"] as const

export type Side = (typeof sides)[number]

export const consoleSpecifier = (side: Side) => `zag-playground:console/${side}`

export const hostRegistry = "__zagPlaygroundHost"

export interface ModuleUrls {
  module: (code: string) => string
  host: (specifier: string) => string
}

export interface PreviewInput {
  files: Files
  component: string
  transform: TransformResult
  transformReact: TransformReact
  urls: ModuleUrls
  nodeEnv: "production" | "development"
}

const identifier = /^[A-Za-z_$][\w$]*$/

export function hostModuleSource(specifier: string, namespace: object): string {
  const names = Object.keys(namespace).filter((name) => name !== "default" && identifier.test(name))
  const lines = [`const m = globalThis.${hostRegistry}[${JSON.stringify(specifier)}];`]
  lines.push(`export default ${"default" in namespace ? "m.default" : "m"};`)
  names.forEach((name, index) => lines.push(`const v${index} = m.${name};`, `export { v${index} as ${name} };`))
  return `${lines.join("\n")}\n`
}

const normalize = (path: string) => {
  const parts: string[] = []
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue
    if (part === "..") parts.pop()
    else parts.push(part)
  }
  return `/${parts.join("/")}`
}

const dirOf = (path: string) => path.slice(0, path.lastIndexOf("/")) || "/"

type ExportTarget = string | { import?: ExportTarget; default?: ExportTarget } | null | undefined

const exportPath = (target: ExportTarget): string | undefined => {
  if (target === null || target === undefined) return undefined
  if (typeof target === "string") return target
  return exportPath(target.import) ?? exportPath(target.default)
}

interface PackageJson {
  exports?: Record<string, ExportTarget>
  module?: string
  main?: string
}

const packageName = (specifier: string) => {
  const parts = specifier.split("/")
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier)
}

class Graph {
  private readonly urls = new Map<string, string>()
  private readonly loading = new Set<string>()
  private readonly hooks: Map<string, string>

  constructor(private readonly input: PreviewInput) {
    this.hooks = new Map(input.transform.hooks.map((hook) => [hook.id.replace("\0", ""), hook.code]))
  }

  entry(side: Side, code: string): string {
    const js = this.jsx(inputPath, code, "tsx")
    const prelude = `import { console } from ${JSON.stringify(this.input.urls.host(consoleSpecifier(side)))};\n`
    return this.input.urls.module(prelude + this.rewrite(js, inputPath))
  }

  private jsx(id: string, code: string, lang: "jsx" | "tsx") {
    const result = this.input.transformReact(id, code, {
      lang,
      jsx: { runtime: "automatic" },
      reactCompiler: false,
    })
    if (result.fatal || result.code === "") {
      const messages = result.errors.map((error) => error.message).join("\n")
      throw new Error(`Could not transform ${id}${messages === "" ? "" : `:\n${messages}`}`)
    }
    return result.code
  }

  private load(key: string): string {
    const cached = this.urls.get(key)
    if (cached !== undefined) return cached
    if (this.loading.has(key)) throw new Error(`Import cycle through ${key}`)
    this.loading.add(key)
    const hook = this.hooks.get(key)
    const source = hook === undefined ? this.input.files[key] : this.jsx(key, hook, "jsx")
    if (source === undefined) throw new Error(`Missing module ${key}`)
    const url = this.input.urls.module(this.rewrite(source, key))
    this.loading.delete(key)
    this.urls.set(key, url)
    return url
  }

  private rewrite(source: string, from: string): string {
    const code = source.replace(/\bprocess\.env\.NODE_ENV\b/g, JSON.stringify(this.input.nodeEnv))
    const [imports] = parse(code, from)
    let output = ""
    let last = 0
    for (const specifier of imports) {
      if (specifier.d === -2 || specifier.n === undefined) continue
      const url = this.resolve(specifier.n, from)
      const quoted = code[specifier.s] === '"' || code[specifier.s] === "'"
      output += code.slice(last, specifier.s) + (quoted ? JSON.stringify(url) : url)
      last = specifier.e
    }
    return output + code.slice(last)
  }

  private resolve(specifier: string, from: string): string {
    if (hostSpecifiers.includes(specifier)) return this.input.urls.host(specifier)
    if (specifier.startsWith("zag:hook/")) {
      if (!this.hooks.has(specifier)) throw new Error(`Missing hook module ${specifier}, imported from ${from}`)
      return this.load(specifier)
    }
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      return this.load(this.file(normalize(`${dirOf(from)}/${specifier}`), specifier, from))
    }
    if (specifier.startsWith("/")) return this.load(this.file(normalize(specifier), specifier, from))
    return this.load(this.packageEntry(specifier, from))
  }

  private file(path: string, specifier: string, from: string): string {
    const found = [path, `${path}.mjs`, `${path}.js`, `${path}/index.mjs`, `${path}/index.js`].find(
      (candidate) => this.input.files[candidate] !== undefined,
    )
    if (found === undefined) throw new Error(`Cannot resolve "${specifier}" from ${from}`)
    return found
  }

  private packageEntry(specifier: string, from: string): string {
    const name = packageName(specifier)
    const json = this.input.files[`/node_modules/${name}/package.json`]
    if (json === undefined) throw new Error(`Cannot resolve "${specifier}" from ${from}`)
    const manifest = JSON.parse(json) as PackageJson
    const subpath = `.${specifier.slice(name.length)}`
    const target =
      exportPath(manifest.exports?.[subpath]) ??
      (subpath === "." ? (manifest.module ?? manifest.main ?? "index.js") : subpath)
    return this.file(normalize(`/node_modules/${name}/${target}`), specifier, from)
  }
}

export async function buildPreviewEntries(input: PreviewInput): Promise<Record<Side, string>> {
  await init
  return {
    runtime: new Graph(input).entry("runtime", input.component),
    compiled: new Graph(input).entry("compiled", input.transform.code),
  }
}

export function pickComponent(namespace: Record<string, unknown>): { name: string; component: unknown } | null {
  if (typeof namespace.default === "function") return { name: "default", component: namespace.default }
  const name = Object.keys(namespace)
    .sort()
    .find((key) => /^[A-Z]/.test(key) && typeof namespace[key] === "function")
  return name === undefined ? null : { name, component: namespace[name] }
}
