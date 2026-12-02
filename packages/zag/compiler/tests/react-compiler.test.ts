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
    "accordion-controlled.tsx",
    "accordion.tsx",
    "checkbox-controlled.tsx",
    "checkbox.tsx",
    "combobox-controlled.tsx",
    "combobox.tsx",
    "dialog-controlled.tsx",
    "dialog.tsx",
    "menu-controlled.tsx",
    "menu-nested-mixed.tsx",
    "menu-nested.tsx",
    "menu.tsx",
    "popover-controlled.tsx",
    "popover.tsx",
    "select-controlled.tsx",
    "select.tsx",
    "switch-controlled.tsx",
    "switch.tsx",
    "tabs-controlled.tsx",
    "tabs.tsx",
    "toggle-group-controlled.tsx",
    "toggle-group.tsx",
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
    const optsOut = source.includes(`"use no zag"`)
    expect(zag.diagnostics.filter((diagnostic) => !(optsOut && diagnostic.code === "opted-out"))).toEqual([])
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
    const optsOut = source.includes(`"use no zag"`)
    expect(logs.filter((log) => !(optsOut && log.includes("warning[opted-out]")))).toEqual([])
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

const arkHook = (component: string, file: string) =>
  realpathSync(
    fileURLToPath(new URL(`../node_modules/@ark-ui/react/dist/components/${component}/${file}`, import.meta.url)),
  )

test("Ark's useAccordion compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("accordion", "use-accordion.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useAccordionMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useAccordionMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useAccordion = result.code.slice(result.code.indexOf("var useAccordion = "))
  expect(useAccordion.slice(0, useAccordion.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useCheckbox compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("checkbox", "use-checkbox.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useCheckboxMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useCheckboxMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useCheckbox = result.code.slice(result.code.indexOf("var useCheckbox = "))
  expect(useCheckbox.slice(0, useCheckbox.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useSwitch compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("switch", "use-switch.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useSwitchMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useSwitchMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useSwitch = result.code.slice(result.code.indexOf("var useSwitch = "))
  expect(useSwitch.slice(0, useSwitch.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useToggleGroup compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("toggle-group", "use-toggle-group.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useToggleGroupMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useToggleGroupMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useToggleGroup = result.code.slice(result.code.indexOf("var useToggleGroup = "))
  expect(useToggleGroup.slice(0, useToggleGroup.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useDialog compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("dialog", "use-dialog.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useDialogMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useDialogMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useDialog = result.code.slice(result.code.indexOf("var useDialog = "))
  expect(useDialog.slice(0, useDialog.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useSelect compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("select", "use-select.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useSelectMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useSelectMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useSelect = result.code.slice(result.code.indexOf("var useSelect = "))
  expect(useSelect.slice(0, useSelect.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useCombobox compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("combobox", "use-combobox.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useComboboxMachine(")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useComboboxMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useCombobox = result.code.slice(result.code.indexOf("var useCombobox = "))
  expect(useCombobox.slice(0, useCombobox.indexOf("\n};\n"))).toContain(" = _c(")
})

test("Ark's useMenu compiles with no React Compiler bailouts and memoises both hooks", () => {
  const id = arkHook("menu", "use-menu.js")
  const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all" })
  expect(zag.diagnostics).toEqual([])
  expect(zag.code).toContain("function useMenuMachine(")
  expect(zag.code).toContain("const [serviceApi, service] = useMenuMachine(machineProps, normalizeProps)")

  const result = reactCompile(id, zag.code, ["node_modules"])
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  const hookMachine = result.code.slice(result.code.indexOf("function useMenuMachine("))
  expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  const useMenu = result.code.slice(result.code.indexOf("var useMenu = "))
  expect(useMenu.slice(0, useMenu.indexOf("\n};\n"))).toContain(" = _c(")
})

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

test.each([
  ["presence", "use-presence.js", "usePresenceMachine", "usePresence"],
  ["collapsible", "use-collapsible.js", "useCollapsibleMachine", "useCollapsible"],
])(
  "Ark's %s hook compiles with no zag diagnostics, and React Compiler only rejects Ark's own ref reads",
  (component, file, machine, hook) => {
    const id = arkHook(component, file)
    const source = readFileSync(id, "utf8")
    const zag = transform(source, id, { panicThreshold: "all" })
    const optsOut = source.includes(`"use no zag"`)
    expect(zag.diagnostics.filter((diagnostic) => !(optsOut && diagnostic.code === "opted-out"))).toEqual([])
    expect(zag.code).toContain(`function ${machine}(`)

    const original = reactCompileLenient(id, source)
    expect(original.errors.length).toBeGreaterThan(0)
    expect(new Set(original.errors.map((error) => error.message))).toEqual(
      new Set(["Cannot access refs during render"]),
    )

    const result = reactCompileLenient(id, zag.code)
    expect(result.errors.map((error) => error.message)).toEqual(original.errors.map((error) => error.message))
    const arkStart = zag.code.indexOf(`var ${hook} = `)
    expect(arkStart).toBeGreaterThan(zag.code.indexOf(`function ${machine}(`))
    for (const error of result.errors) for (const start of error.starts) expect(start).toBeGreaterThan(arkStart)

    const hookMachine = result.code.slice(result.code.indexOf(`function ${machine}(`))
    expect(hookMachine.slice(0, hookMachine.indexOf("\n}\n"))).toContain(" = _c(")
  },
)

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
