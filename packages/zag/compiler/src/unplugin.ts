import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"

import { createUnplugin } from "unplugin"

import { transform, type Diagnostic, type PanicThreshold, type Severity } from "./index.ts"

export interface ZagCompilerOptions {
  panicThreshold?: PanicThreshold
}

const handledPackage = /^(?:@ark-ui\/react|@isbatak\/ark-[^/]+)$/

const nodeModulesOutsideHandledPackages =
  /\/node_modules\/(?!(?:\.pnpm\/[^/]+\/node_modules\/)?(?:@ark-ui\/react|@isbatak\/ark-[^/]+)\/)/

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/")

const dependencyNames = (root: string): string[] => {
  let manifest: Record<string, unknown>
  try {
    manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
  } catch {
    return []
  }
  const fields = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]
  return fields.flatMap((field) => Object.keys((manifest[field] as Record<string, string> | undefined) ?? {}))
}

export const sharedPackages = [
  "@zag-js/dismissable",
  "@zag-js/focus-trap",
  "@zag-js/remove-scroll",
  "@zag-js/aria-hidden",
  "@zag-js/focus-visible",
  "@zag-js/tooltip",
]

export const handledPackages = (root: string): string[] => [
  ...new Set(["@ark-ui/react", ...dependencyNames(root).filter((name) => handledPackage.test(name))]),
]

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
        id: { include: /\.[cm]?[jt]sx?(?:$|\?)/, exclude: nodeModulesOutsideHandledPackages },
        code: /@zag-js\/|@isbatak\/zag-/,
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
    vite: {
      config(config) {
        const unbundled = [...handledPackages(resolve(config.root ?? process.cwd())), ...sharedPackages]
        const optimizeDeps = config.optimizeDeps
        if (optimizeDeps?.include) {
          optimizeDeps.include = optimizeDeps.include.filter((entry) => {
            const target = entry.split(">").at(-1)?.trim() ?? entry
            return !unbundled.includes(packageName(target))
          })
        }
        return {
          optimizeDeps: { exclude: unbundled.filter((name) => !optimizeDeps?.exclude?.includes(name)) },
        }
      },
    },
  }
})
