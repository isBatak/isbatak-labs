import type { Diagnostic, TransformResult } from "@isbatak/zag-compiler/wasm"

import { inputPath } from "./compile.ts"

export interface ReactCompilerError {
  severity: string
  message: string
  labels: { start: number }[]
  helpMessage: string | null
}

export interface ReactCompilerOptions {
  jsx: "preserve"
  reactCompiler: { panicThreshold: "none"; reportDiagnostics: true }
}

export interface JsxTransformOptions {
  lang: "jsx" | "tsx"
  jsx: { runtime: "automatic" }
  reactCompiler: false
}

export type TransformReact = (
  filename: string,
  code: string,
  options: ReactCompilerOptions | JsxTransformOptions,
) => { fatal: boolean; code: string; errors: ReactCompilerError[] }

export interface ReactCompiledModule {
  id: string
  code: string
  fatal: boolean
  diagnostics: Diagnostic[]
}

const options: ReactCompilerOptions = {
  jsx: "preserve",
  reactCompiler: { panicThreshold: "none", reportDiagnostics: true },
}

const severities: Record<string, Diagnostic["severity"]> = { Error: "error", Warning: "warning", Advice: "info" }

const position = (code: string, offset: number) => {
  const before = code.slice(0, offset)
  const lineStart = before.lastIndexOf("\n") + 1
  return { line: before.split("\n").length, column: offset - lineStart + 1 }
}

const toDiagnostic = (id: string, code: string, error: ReactCompilerError): Diagnostic => {
  const start = error.labels[0]?.start
  const help = error.helpMessage === null ? "" : ` (${error.helpMessage})`
  return {
    code: "react-compiler",
    severity: severities[error.severity] ?? "error",
    message: `${id}: ${error.message}${help}`,
    ...(start === undefined ? {} : { start, ...position(code, start) }),
  }
}

const compileModule = (transformReact: TransformReact, id: string, filename: string, code: string) => {
  const result = transformReact(filename, code, options)
  return {
    id,
    code: result.code,
    fatal: result.fatal,
    diagnostics: result.errors.map((error) => toDiagnostic(id, code, error)),
  }
}

export function reactCompileModules(transformReact: TransformReact, transform: TransformResult): ReactCompiledModule[] {
  return [
    compileModule(transformReact, inputPath, inputPath, transform.code),
    ...transform.hooks.map((hook) =>
      compileModule(transformReact, hook.id.replace("\0", ""), hook.id.split("?")[0] ?? hook.id, hook.code),
    ),
  ]
}

export function formatReactCompiled(modules: ReactCompiledModule[]): string {
  return modules
    .map(
      (module) => `// ${module.id}\n${module.fatal ? "// React Compiler stopped with a fatal error\n" : module.code}`,
    )
    .join("\n\n")
}
