import { createUnplugin } from "unplugin"

import { transform, type Diagnostic, type PanicThreshold, type Severity } from "./index.ts"

export interface ZagCompilerOptions {
  panicThreshold?: PanicThreshold
}

const panics = (severity: Severity, threshold: PanicThreshold): boolean => {
  if (threshold === "all") return severity !== "warning"
  if (threshold === "critical") return severity === "critical"
  return false
}

const message = (id: string, diagnostic: Diagnostic) => ({
  id,
  code: diagnostic.code,
  message: `${diagnostic.severity}[${diagnostic.code}] ${diagnostic.message}`,
  loc: { file: id, line: diagnostic.line, column: diagnostic.column },
})

export const zagCompiler = createUnplugin<ZagCompilerOptions | undefined, false>((options) => {
  const threshold = options?.panicThreshold ?? "none"
  return {
    name: "zag-compiler",
    enforce: "pre",
    transform: {
      filter: {
        id: { include: /\.[cm]?[jt]sx?(?:$|\?)/, exclude: /\/node_modules\// },
        code: "@zag-js/",
      },
      handler(code, id) {
        const result = transform(code, id)
        const panic = result.diagnostics.find((diagnostic) => panics(diagnostic.severity, threshold))
        for (const diagnostic of result.diagnostics) {
          if (diagnostic !== panic) this.warn(message(id, diagnostic))
        }
        if (panic) this.error(message(id, panic))
        if (result.map === undefined) return null
        return { code: result.code, map: result.map }
      },
    },
  }
})
