import { createRequire } from "node:module"

export type PanicThreshold = "none" | "critical" | "all"

export type Severity = "info" | "warning" | "error" | "critical"

export type HookStrategy = "call-site" | "shared"

export type MemoMode = "manual" | "compiler"

export interface TransformOptions {
  panicThreshold?: PanicThreshold
  hookStrategy?: HookStrategy
  memo?: MemoMode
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
  hookFunctions: string[]
}

export const hookModulePrefix = "zag:hook/"

interface Binding {
  version(): string
  transform(code: string, id: string, options?: TransformOptions): TransformResult
}

const require = createRequire(import.meta.url)
const binding = require(`../zag-compiler.${process.platform}-${process.arch}.node`) as Binding

export const version = (): string => binding.version()

export const transform = (code: string, id: string, options?: TransformOptions): TransformResult =>
  binding.transform(code, id, options)
