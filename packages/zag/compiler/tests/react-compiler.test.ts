import { readdirSync, readFileSync, realpathSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import react from "@vitejs/plugin-react"
import { transformSync } from "oxc-transform-react"
import { build, type Plugin, type Rollup } from "vite"

import { transform } from "../src/index.ts"
import zagCompiler from "../src/vite.ts"

const fixturesDir = fileURLToPath(new URL("browser/fixtures/", import.meta.url))

const fixtures = readdirSync(fixturesDir)
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => ({ id: `${fixturesDir}${name}`, name, source: readFileSync(`${fixturesDir}${name}`, "utf8") }))
  .filter((fixture) => fixture.source.includes(`from "@zag-js/`))

const refBailout = `import { useRef } from "react";
export function useRenderCount() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}
`

const reactCompile = (id: string, code: string, sources?: string[]) => {
  const result = transformSync(id, code, {
    reactCompiler: { panicThreshold: "all_errors", reportDiagnostics: true, ...(sources ? { sources } : {}) },
  })
  return { fatal: result.fatal, errors: result.errors.map((error) => error.message), code: result.code }
}

const topLevelFunctions = (code: string) => {
  const matches = [...code.matchAll(/^(?:export )?(?:default )?function (\w+)\(/gm)]
  return matches.map((match, index) => ({
    name: match[1] ?? "",
    body: code.slice(match.index, matches[index + 1]?.index ?? code.length),
  }))
}

const isComponentOrHook = (name: string) => /^(?:use[A-Z]|[A-Z])/.test(name)

test("finds the differential fixtures that use Zag", () => {
  expect(fixtures.map((fixture) => fixture.name)).toEqual([
    "popover-controlled.tsx",
    "popover.tsx",
    "tabs-controlled.tsx",
    "tabs.tsx",
    "tooltip-controlled.tsx",
    "tooltip.tsx",
  ])
})

test("reports a React Compiler bailout as fatal", () => {
  const result = reactCompile("/bailout.ts", refBailout)
  expect(result.fatal).toBe(true)
  expect(result.errors).toContain("Cannot access refs during render")
})

describe.each(fixtures)("$name", ({ id, source }) => {
  test("compiles with no React Compiler bailouts and memoises every component and hook", () => {
    const zag = transform(source, id, { panicThreshold: "all" })
    expect(zag.diagnostics).toEqual([])
    expect(zag.code).toMatch(/function use\w+Machine\(/)

    const result = reactCompile(id, zag.code)
    expect(result.errors).toEqual([])
    expect(result.fatal).toBe(false)

    const memoised = topLevelFunctions(result.code)
      .filter((fn) => isComponentOrHook(fn.name))
      .map((fn) => ({ name: fn.name, memoised: fn.body.includes(" = _c(") }))
    expect(memoised.length).toBeGreaterThanOrEqual(2)
    expect(memoised.filter((fn) => !fn.memoised)).toEqual([])
  })
})

const entry = (id: string, source: string): Plugin => ({
  name: "entry",
  enforce: "pre",
  resolveId: (resolved) => (resolved === "entry" ? id : null),
  load: (loaded) => (loaded === id ? source : null),
})

const buildWithReactCompiler = async (id: string, source: string) => {
  const logs: string[] = []
  const output = (await build({
    configFile: false,
    mode: "production",
    logLevel: "silent",
    plugins: [
      entry(id, source),
      zagCompiler({ panicThreshold: "all" }),
      react({ compiler: { panicThreshold: "all_errors", logDiagnostics: true } }),
    ],
    build: {
      write: false,
      minify: false,
      rolldownOptions: {
        input: "entry",
        preserveEntrySignatures: "strict",
        external: (external) => !external.startsWith("/") && !external.startsWith("."),
        onLog: (_level, log) => {
          if (log.plugin === "zag-compiler" || log.plugin === "vite:react-compiler") logs.push(log.message)
        },
      },
    },
  })) as Rollup.RollupOutput
  return { code: output.output[0].code, logs }
}

describe.each(fixtures)("$name in a Vite build with @vitejs/plugin-react compiler: true", ({ id, source }) => {
  test("builds with no zag or React Compiler diagnostics", async () => {
    const { code, logs } = await buildWithReactCompiler(id, source)
    expect(logs).toEqual([])
    expect(code).toMatch(/function use\w+Machine\(/)
    expect(code).toContain("react/compiler-runtime")
  })
})

test("fails a Vite build on a React Compiler bailout", async () => {
  await expect(buildWithReactCompiler(`${fixturesDir}bailout.ts`, refBailout)).rejects.toThrow(
    "Cannot access refs during render",
  )
})

const arkUseTabs = realpathSync(
  fileURLToPath(new URL("../node_modules/@ark-ui/react/dist/components/tabs/use-tabs.js", import.meta.url)),
)

test("React Compiler skips node_modules unless sources says otherwise", () => {
  const source = readFileSync(arkUseTabs, "utf8")
  expect(reactCompile(arkUseTabs, source).code).not.toContain("react/compiler-runtime")
  expect(reactCompile(arkUseTabs, source, ["node_modules"]).code).toContain("react/compiler-runtime")
})

test("Ark's useTabs compiles with no React Compiler bailouts and memoises both hooks", () => {
  const zag = transform(readFileSync(arkUseTabs, "utf8"), arkUseTabs, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useTabsMachine(")

  const result = reactCompile(arkUseTabs, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useTabsMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useTabs = result.code.slice(result.code.indexOf("var useTabs = "))
  expect(useTabs.slice(0, useTabs.indexOf("\n};\n"))).toContain(" = _c(")
})

const arkUsePopover = realpathSync(
  fileURLToPath(new URL("../node_modules/@ark-ui/react/dist/components/popover/use-popover.js", import.meta.url)),
)

test("Ark's usePopover compiles with no React Compiler bailouts and memoises both hooks", () => {
  const zag = transform(readFileSync(arkUsePopover, "utf8"), arkUsePopover, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function usePopoverMachine(")

  const result = reactCompile(arkUsePopover, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function usePopoverMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const usePopover = result.code.slice(result.code.indexOf("var usePopover = "))
  expect(usePopover.slice(0, usePopover.indexOf("\n};\n"))).toContain(" = _c(")
})

const arkUseTooltip = realpathSync(
  fileURLToPath(new URL("../node_modules/@ark-ui/react/dist/components/tooltip/use-tooltip.js", import.meta.url)),
)

test("Ark's useTooltip compiles with no React Compiler bailouts and memoises both hooks", () => {
  const zag = transform(readFileSync(arkUseTooltip, "utf8"), arkUseTooltip, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useTooltipMachine(")

  const result = reactCompile(arkUseTooltip, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useTooltipMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useTooltip = result.code.slice(result.code.indexOf("var useTooltip = "))
  expect(useTooltip.slice(0, useTooltip.indexOf("\n};\n"))).toContain(" = _c(")
})

const arkUsePresence = realpathSync(
  fileURLToPath(new URL("../node_modules/@ark-ui/react/dist/components/presence/use-presence.js", import.meta.url)),
)

const reactCompileLenient = (id: string, code: string) => {
  const result = transformSync(id, code, {
    reactCompiler: { panicThreshold: "none", reportDiagnostics: true, sources: ["node_modules"] },
  })
  return {
    code: result.code,
    errors: result.errors.map((error) => ({
      message: error.message,
      starts: error.labels.map((label) => label.start),
    })),
  }
}

test("Ark's usePresence compiles with no zag diagnostics, and React Compiler only rejects Ark's own ref reads", () => {
  const source = readFileSync(arkUsePresence, "utf8")
  const zag = transform(source, arkUsePresence, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function usePresenceMachine(")

  const original = reactCompileLenient(arkUsePresence, source)
  expect(original.errors.length).toBeGreaterThan(0)
  expect(new Set(original.errors.map((error) => error.message))).toEqual(new Set(["Cannot access refs during render"]))

  const result = reactCompileLenient(arkUsePresence, zag.code)
  expect(result.errors.map((error) => error.message)).toEqual(original.errors.map((error) => error.message))
  const arkStart = zag.code.indexOf("var usePresence = ")
  expect(arkStart).toBeGreaterThan(zag.code.indexOf("function usePresenceMachine("))
  for (const error of result.errors) for (const start of error.starts) expect(start).toBeGreaterThan(arkStart)

  const hookMachine = result.code.slice(result.code.indexOf("function usePresenceMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
})

const resolvePackageFile = (specifier: string, file: string) =>
  realpathSync(fileURLToPath(new URL(file, import.meta.resolve(specifier))))

const arkCaliper = resolvePackageFile("@isbatak/ark-caliper/package.json", "./src/react/caliper.tsx")

test("ark-caliper's specialised definePrimitive compiles with no React Compiler bailouts", () => {
  const zag = transform(readFileSync(arkCaliper, "utf8"), arkCaliper, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("useCompiledMachine: useZagCaliperMachine")

  const result = reactCompile(arkCaliper, zag.code)
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hook = topLevelFunctions(result.code).find((fn) => fn.name === "useZagCaliperMachine")
  expect(hook?.body).toContain(" = _c(")
})

test("ark-kit's hook around a compiled machine compiles with no React Compiler bailouts", () => {
  const arkKit = createRequire(arkCaliper).resolve("@isbatak/ark-kit/react")
  const usePrimitive = realpathSync(join(dirname(arkKit), "use-primitive.ts"))
  const result = reactCompile(usePrimitive, readFileSync(usePrimitive, "utf8"))
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  expect(result.code).toContain("function useCompiledMachineApi(")
})
