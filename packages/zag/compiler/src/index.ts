import { createRequire } from "node:module"

export type PanicThreshold = "none" | "critical" | "all"

export type Severity = "info" | "warning" | "error" | "critical"

export type ModuleManifest =
  | { kind: "object"; properties: Record<string, ModuleManifest> }
  | { kind: "root"; machine: string; contextHook: string; knownIncompatible?: string }
  | {
      kind: "part"
      contextHook: string
      propGetter: string
      getterArgs?: string[]
      argsFrom?: string[]
      passThrough?: string[]
      knownIncompatible?: string
    }
  | { kind: "hook"; machine: string; internal?: boolean }
  | { kind: "contextConsumer"; contextHook: string }

export type ModuleManifestProvider = Record<string, ModuleManifest>

export interface TransformOptions {
  panicThreshold?: PanicThreshold
  moduleManifestProvider?: ModuleManifestProvider
}

export interface Diagnostic {
  code: string
  severity: Severity
  message: string
  start: number
  end: number
  line: number
  column: number
}

export interface HookModule {
  id: string
  name: string
  code: string
  map: string
}

export interface TransformResult {
  code: string
  map?: string
  diagnostics: Diagnostic[]
  hooks: HookModule[]
  dependencies: string[]
}

export const hookModulePrefix = "zag:hook/"

interface BindingOptions {
  panicThreshold?: PanicThreshold | undefined
  moduleManifestProviderJson?: string | undefined
}

interface Binding {
  version(): string
  transform(code: string, id: string, options?: BindingOptions): TransformResult
}

const require = createRequire(import.meta.url)
const binding = require(`../zag-compiler.${process.platform}-${process.arch}.node`) as Binding

export const version = (): string => binding.version()

const manifestJson = new WeakMap<ModuleManifestProvider, string>()

const providerJson = (provider: ModuleManifestProvider | undefined): string | undefined => {
  if (!provider) return undefined
  let json = manifestJson.get(provider)
  if (json === undefined) {
    json = JSON.stringify(provider)
    manifestJson.set(provider, json)
  }
  return json
}

export const transform = (code: string, id: string, options?: TransformOptions): TransformResult =>
  binding.transform(code, id, {
    panicThreshold: options?.panicThreshold,
    moduleManifestProviderJson: providerJson(options?.moduleManifestProvider),
  })
