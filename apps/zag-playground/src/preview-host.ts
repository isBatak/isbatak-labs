import * as floatingUi from "@floating-ui/dom"
import * as proxyCompare from "proxy-compare"
import * as React from "react"
import * as ReactDOM from "react-dom"
import * as jsxRuntime from "react/jsx-runtime"

import { consoleSpecifier, hostModuleSource, hostRegistry, sides, type ModuleUrls, type Side } from "./preview-graph.ts"

export const hostModules: Record<string, object> = {
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "react-dom": ReactDOM,
  "@floating-ui/dom": floatingUi,
  "proxy-compare": proxyCompare,
}

export type ConsoleListener = (side: Side, method: string, args: unknown[]) => void

const sideConsole = (side: Side, listen: () => ConsoleListener | null) => {
  const forward =
    (method: "log" | "info" | "warn" | "error" | "debug") =>
    (...args: unknown[]) => {
      listen()?.(side, method, args)
      console[method](...args)
    }
  return {
    ...console,
    log: forward("log"),
    info: forward("info"),
    warn: forward("warn"),
    error: forward("error"),
    debug: forward("debug"),
  }
}

export function installHost(listen: () => ConsoleListener | null): Record<string, object> {
  const registry: Record<string, object> = { ...hostModules }
  for (const side of sides) registry[consoleSpecifier(side)] = { console: sideConsole(side, listen) }
  Object.assign(globalThis, { [hostRegistry]: registry })
  return registry
}

export function blobUrls(registry: Record<string, object>): ModuleUrls & { revoke: () => void } {
  const hosts = new Map<string, string>()
  const created: string[] = []
  const blob = (code: string) => URL.createObjectURL(new Blob([code], { type: "text/javascript" }))
  return {
    module: (code) => {
      const url = blob(code)
      created.push(url)
      return url
    },
    host: (specifier) => {
      const cached = hosts.get(specifier)
      if (cached !== undefined) return cached
      const namespace = registry[specifier]
      if (namespace === undefined) throw new Error(`No host module ${specifier}`)
      const url = blob(hostModuleSource(specifier, namespace))
      hosts.set(specifier, url)
      created.push(url)
      return url
    },
    revoke: () => {
      for (const url of created.splice(0)) URL.revokeObjectURL(url)
    },
  }
}
