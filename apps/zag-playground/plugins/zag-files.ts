import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

import type { Plugin } from "vite"

export type Files = Record<string, string>

const appRoot = dirname(dirname(fileURLToPath(import.meta.url)))

export const filesModuleId = "virtual:zag-playground/files"

const isDistSource = (path: string) => {
  if (/\.d\.m?ts$|\.map$/.test(path)) return false
  if (path.endsWith(".mjs")) return true
  return path.endsWith(".js") && !existsSync(path.replace(/\.js$/, ".mjs"))
}

const collectDist = (dir: string, root: string, files: Files) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) collectDist(path, root, files)
    else if (isDistSource(path)) files[relative(root, path)] = readFileSync(path, "utf8")
  }
}

export function virtualNodeModules(packages: readonly string[]): Files {
  const files: Files = {}
  const pending = packages.map((name) => ({ name, dir: realpathSync(join(appRoot, "node_modules", name)) }))
  for (let next = pending.pop(); next; next = pending.pop()) {
    const { name, dir } = next
    const key = `/node_modules/${name}/package.json`
    if (files[key]) continue
    const json = readFileSync(join(dir, "package.json"), "utf8")
    files[key] = json
    const dist: Files = {}
    collectDist(join(dir, "dist"), dir, dist)
    for (const [path, source] of Object.entries(dist)) files[`/node_modules/${name}/${path}`] = source
    const store = name.split("/").reduce((path) => dirname(path), dir)
    const { dependencies = {} } = JSON.parse(json) as { dependencies?: Record<string, string> }
    for (const dependency of Object.keys(dependencies).filter((key) => key.startsWith("@zag-js/"))) {
      pending.push({ name: dependency, dir: realpathSync(join(store, dependency)) })
    }
  }
  return files
}

export function zagFiles(packages: readonly string[]): Plugin {
  const resolvedId = `\0${filesModuleId}`
  return {
    name: "zag-playground:files",
    resolveId: (id) => (id === filesModuleId ? resolvedId : undefined),
    load: (id) => (id === resolvedId ? `export default ${JSON.stringify(virtualNodeModules(packages))}` : undefined),
  }
}
