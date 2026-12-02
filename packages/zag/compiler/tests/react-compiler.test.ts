import { readdirSync, readFileSync, realpathSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import react from "@vitejs/plugin-react"
import { transformSync } from "oxc-transform-react"
import { build, type Plugin, type Rollup } from "vite"

import {
  hookModulePrefix,
  transform,
  type Diagnostic,
  type HookModule,
  type HookStrategy,
  type MemoMode,
  type TransformResult,
} from "../src/index.ts"
import { memoisedByReactCompiler } from "../src/unplugin.ts"
import zagCompiler from "../src/vite.ts"

const hookStrategies: HookStrategy[] = ["call-site", "shared"]

const memoModes: MemoMode[] = ["manual", "compiler"]

const modes = hookStrategies.flatMap((hookStrategy) => memoModes.map((memo) => ({ hookStrategy, memo })))

const identityOnlyHooks = /\b(?:useMemo|useCallback)\(|const \[\[/

const fixturesDir = fileURLToPath(new URL("browser/fixtures/", import.meta.url))

const fixtures = readdirSync(fixturesDir)
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => ({ id: `${fixturesDir}${name}`, name, source: readFileSync(`${fixturesDir}${name}`, "utf8") }))
  .filter((fixture) => fixture.source.includes(`from "@zag-js/`))

const escapeSuffix = ", so it escapes and its prop getters stay behind the generated hook"

const apiEscapes = (diagnostics: Diagnostic[]) =>
  diagnostics
    .filter((diagnostic) => diagnostic.code === "api-escape")
    .map((diagnostic) => `${diagnostic.line}:${diagnostic.column} ${diagnostic.message.replace(escapeSuffix, "")}`)

const notApiEscapes = (diagnostics: Diagnostic[]) =>
  diagnostics.filter((diagnostic) => diagnostic.code !== "api-escape")

const fixtureApiEscapes: Record<string, string[]> = {
  "combobox.tsx": ["64:40 @zag-js/combobox: api is passed to <Item> as api"],
  "menu-nested-mixed.tsx": ["46:48 @zag-js/menu: schoolApi is passed to root.api.getTriggerItemProps()"],
  "menu-nested.tsx": [
    "52:43 @zag-js/menu: schoolApi is passed to api.getTriggerItemProps()",
    "59:49 @zag-js/menu: eraApi is passed to schoolApi.getTriggerItemProps()",
  ],
  "select.tsx": [61, 62, 63, 64, 65].map((line) => `${line}:21 @zag-js/select: api is passed to <Item> as api`),
}

const bundledApiEscapes = (name: string, source: string) =>
  [name, ...Array.from(source.matchAll(/from "\.\/([\w-]+\.tsx)"/g), (match) => match[1] ?? "")].flatMap((fixture) =>
    (fixtureApiEscapes[fixture] ?? []).map((escape) => escape.slice(escape.indexOf(" ") + 1)),
  )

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

const hookFile = (hook: HookModule) => hook.id.split("?")[0] ?? hook.id

const machineModule = (
  zag: TransformResult,
  id: string,
  machine: string,
  hookStrategy: HookStrategy,
  memo: MemoMode = "manual",
) => {
  const hooks = zag.hooks.filter((hook) => hook.code.includes(`function ${machine}(`))
  expect(hooks).toHaveLength(hookStrategy === "shared" ? 1 : 0)
  expect(zag.code.includes(`function ${machine}(`)).toBe(hookStrategy === "call-site")
  const [hook] = hooks
  const module = hook ? { id: hookFile(hook), code: hook.code } : { id, code: zag.code }
  const generated = module.code.slice(module.code.indexOf(`function ${machine}(`))
  expect(identityOnlyHooks.test(generated.slice(0, generated.indexOf("\n}\n")))).toBe(memo === "manual")
  return module
}

const functionBody = (code: string, start: string, end: string) => {
  const body = code.slice(code.indexOf(start))
  return body.slice(0, body.indexOf(end))
}

describe.each(modes)("hookStrategy $hookStrategy, memo $memo", ({ hookStrategy, memo }) => {
  describe.each(fixtures)("$name", ({ id, name, source }) => {
    test("compiles with no React Compiler bailouts and memoises every component and hook", () => {
      const zag = transform(source, id, { panicThreshold: "all", hookStrategy, memo })
      const optsOut = source.includes(`"use no zag"`)
      expect(
        notApiEscapes(zag.diagnostics).filter((diagnostic) => !(optsOut && diagnostic.code === "opted-out")),
      ).toEqual([])
      expect(apiEscapes(zag.diagnostics)).toEqual(fixtureApiEscapes[name] ?? [])
      expect(zag.hooks.length > 0).toBe(hookStrategy === "shared")

      const modules = [{ id, code: zag.code }, ...zag.hooks.map((hook) => ({ id: hookFile(hook), code: hook.code }))]
      expect(modules.map((module) => module.code).join("\n")).toMatch(/function use\w+Machine\(/)
      const memoised = modules.flatMap((module) => {
        const result = reactCompile(module.id, module.code)
        expect(result.errors).toEqual([])
        expect(result.fatal).toBe(false)
        return topLevelFunctions(result.code)
          .filter((fn) => isComponentOrHook(fn.name))
          .map((fn) => ({ name: fn.name, memoised: fn.body.includes(" = _c(") }))
      })
      expect(memoised.length).toBeGreaterThanOrEqual(2)
      expect(memoised.filter((fn) => !fn.memoised)).toEqual([])
      const generated = [
        ...zag.hookFunctions.map((name) => ({ id, code: zag.code, name })),
        ...zag.hooks.map((hook) => ({ id: hookFile(hook), code: hook.code, name: hook.name })),
      ]
      expect(generated.length).toBeGreaterThan(0)
      for (const hook of generated) {
        const body = functionBody(hook.code, `function ${hook.name}(`, "\n}\n")
        expect(identityOnlyHooks.test(body)).toBe(memo === "manual")
        expect(memoisedByReactCompiler(reactCompile(hook.id, hook.code).code, hook.name)).toBe(true)
      }
    })
  })
})

const entry = (id: string, source: string): Plugin => ({
  name: "entry",
  enforce: "pre",
  resolveId: (resolved) => (resolved === "entry" ? id : null),
  load: (loaded) => (loaded === id ? source : null),
})

const buildWithReactCompiler = async (
  id: string,
  source: string,
  hookStrategy: HookStrategy = "call-site",
  memo: MemoMode = "manual",
  reactCompiler = true,
) => {
  const logs: string[] = []
  const output = (await build({
    configFile: false,
    mode: "production",
    logLevel: "silent",
    plugins: [
      entry(id, source),
      zagCompiler({ panicThreshold: "all", hookStrategy, memo }),
      react(reactCompiler ? { compiler: { panicThreshold: "all_errors", logDiagnostics: true } } : {}),
    ],
    build: {
      write: false,
      minify: false,
      rolldownOptions: {
        input: "entry",
        preserveEntrySignatures: "strict",
        external: (external) =>
          !external.startsWith("/") && !external.startsWith(".") && !external.startsWith(hookModulePrefix),
        onLog: (_level, log) => {
          if (log.plugin === "zag-compiler" || log.plugin === "vite:react-compiler") logs.push(log.message)
        },
      },
    },
  })) as Rollup.RollupOutput
  return { code: output.output[0].code, logs }
}

describe.each(modes)("hookStrategy $hookStrategy, memo $memo", ({ hookStrategy, memo }) => {
  describe.each(fixtures)("$name in a Vite build with @vitejs/plugin-react compiler: true", ({ id, name, source }) => {
    test("builds with no zag or React Compiler diagnostics besides api escapes", async () => {
      const { code, logs } = await buildWithReactCompiler(id, source, hookStrategy, memo)
      const optsOut = source.includes(`"use no zag"`)
      const escapes = logs.filter((log) => log.includes("info[api-escape] "))
      expect(logs.filter((log) => !escapes.includes(log) && !(optsOut && log.includes("warning[opted-out]")))).toEqual(
        [],
      )
      expect(escapes.map((log) => log.slice(log.indexOf("info[api-escape] ") + 17).replace(escapeSuffix, ""))).toEqual(
        bundledApiEscapes(name, source),
      )
      expect(code).toMatch(/function use\w+Machine\(/)
      expect(code).toContain("react/compiler-runtime")
      expect(code.includes(`// \\0${hookModulePrefix}`)).toBe(hookStrategy === "shared")
      const memoCache = /import \{ c(?: as ([\w$]+))? \} from "react\/compiler-runtime"/.exec(code)?.[1] ?? "c"
      const hookRegions = code.split(/\n(?=\/\/ )/).filter((region) => region.startsWith(`// \\0${hookModulePrefix}`))
      expect(hookRegions.length > 0).toBe(hookStrategy === "shared")
      for (const region of hookRegions)
        expect(region).toMatch(new RegExp(`\\bconst \\$ = ${memoCache.replaceAll("$", "\\$")}\\(\\d+\\);`))
    })
  })
})

const tabsFixture = fixtures.find((fixture) => fixture.name === "tabs.tsx")

test.each(hookStrategies)(
  "fails a memo compiler build when React Compiler does not run, under hookStrategy %s",
  async (hookStrategy) => {
    if (!tabsFixture) throw new Error("no tabs fixture")
    await expect(
      buildWithReactCompiler(tabsFixture.id, tabsFixture.source, hookStrategy, "compiler", false),
    ).rejects.toThrow(/useTabsMachine in \S+ was not memoised by React Compiler/)
    const { logs } = await buildWithReactCompiler(tabsFixture.id, tabsFixture.source, hookStrategy, "manual", false)
    expect(logs).toEqual([])
  },
)

test("fails a Vite build on a React Compiler bailout", async () => {
  await expect(buildWithReactCompiler(`${fixturesDir}bailout.ts`, refBailout)).rejects.toThrow(
    "Cannot access refs during render",
  )
})

const arkHook = (component: string, file: string) =>
  realpathSync(
    fileURLToPath(new URL(`../node_modules/@ark-ui/react/dist/components/${component}/${file}`, import.meta.url)),
  )

test("React Compiler skips node_modules unless sources says otherwise", () => {
  const arkUseTabs = arkHook("tabs", "use-tabs.js")
  const source = readFileSync(arkUseTabs, "utf8")
  expect(reactCompile(arkUseTabs, source).code).not.toContain("react/compiler-runtime")
  expect(reactCompile(arkUseTabs, source, ["node_modules"]).code).toContain("react/compiler-runtime")
})

const arkHooks = [
  ["tabs", "use-tabs.js", "useTabsMachine", "useTabs"],
  ["popover", "use-popover.js", "usePopoverMachine", "usePopover"],
  ["tooltip", "use-tooltip.js", "useTooltipMachine", "useTooltip"],
  ["accordion", "use-accordion.js", "useAccordionMachine", "useAccordion"],
  ["checkbox", "use-checkbox.js", "useCheckboxMachine", "useCheckbox"],
  ["switch", "use-switch.js", "useSwitchMachine", "useSwitch"],
  ["toggle-group", "use-toggle-group.js", "useToggleGroupMachine", "useToggleGroup"],
  ["dialog", "use-dialog.js", "useDialogMachine", "useDialog"],
  ["select", "use-select.js", "useSelectMachine", "useSelect"],
  ["combobox", "use-combobox.js", "useComboboxMachine", "useCombobox"],
  ["menu", "use-menu.js", "useMenuMachine", "useMenu"],
]

describe.each(modes)("hookStrategy $hookStrategy, memo $memo", ({ hookStrategy, memo }) => {
  test.each(arkHooks)(
    "Ark's %s hook compiles with no React Compiler bailouts and memoises both hooks",
    (component, file, machine, hook) => {
      const id = arkHook(component, file)
      const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all", hookStrategy, memo })
      expect(notApiEscapes(zag.diagnostics)).toEqual([])
      expect(zag.diagnostics.map((diagnostic) => diagnostic.message.replace(escapeSuffix, ""))).toEqual([
        component === "menu"
          ? "@zag-js/menu: the connect result is stored in an object under api"
          : `@zag-js/${component}: the connect result is returned from ${hook}`,
      ])

      const result = reactCompile(id, zag.code, ["node_modules"])
      expect(result.errors).toEqual([])
      expect(result.fatal).toBe(false)
      expect(functionBody(result.code, `var ${hook} = `, "\n};\n")).toContain(" = _c(")

      const module = machineModule(zag, id, machine, hookStrategy, memo)
      const hookResult = module.code === zag.code ? result : reactCompile(module.id, module.code)
      expect(hookResult.errors).toEqual([])
      expect(hookResult.fatal).toBe(false)
      expect(functionBody(hookResult.code, `function ${machine}(`, "\n}\n")).toContain(" = _c(")
      expect(memoisedByReactCompiler(hookResult.code, machine)).toBe(true)
    },
  )

  test("Ark's useMenu takes the machine service next to the api", () => {
    const id = arkHook("menu", "use-menu.js")
    const zag = transform(readFileSync(id, "utf8"), id, { panicThreshold: "all", hookStrategy })
    expect(zag.code).toContain("const [serviceApi, service] = useMenuMachine(machineProps, normalizeProps)")
  })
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

describe.each(modes)("hookStrategy $hookStrategy, memo $memo", ({ hookStrategy, memo }) => {
  test.each([
    ["presence", "use-presence.js", "usePresenceMachine", "usePresence"],
    ["collapsible", "use-collapsible.js", "useCollapsibleMachine", "useCollapsible"],
  ])(
    "Ark's %s hook compiles with no zag bailouts, and React Compiler only rejects Ark's own ref reads",
    (component, file, machine, hook) => {
      const id = arkHook(component, file)
      const source = readFileSync(id, "utf8")
      const zag = transform(source, id, { panicThreshold: "all", hookStrategy, memo })
      const optsOut = source.includes(`"use no zag"`)
      expect(
        notApiEscapes(zag.diagnostics).filter((diagnostic) => !(optsOut && diagnostic.code === "opted-out")),
      ).toEqual([])
      expect(zag.diagnostics.filter((diagnostic) => diagnostic.code === "api-escape").map((d) => d.message)).toEqual(
        component === "collapsible" ? [`@zag-js/collapsible: api is spread into another value${escapeSuffix}`] : [],
      )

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

      const module = machineModule(zag, id, machine, hookStrategy, memo)
      const hookResult = module.code === zag.code ? result : reactCompile(module.id, module.code)
      expect(hookResult.errors).toEqual(module.code === zag.code ? result.errors : [])
      expect(functionBody(hookResult.code, `function ${machine}(`, "\n}\n")).toContain(" = _c(")
      expect(memoisedByReactCompiler(hookResult.code, machine)).toBe(true)
    },
  )
})

const resolvePackageFile = (specifier: string, file: string) =>
  realpathSync(fileURLToPath(new URL(file, import.meta.resolve(specifier))))

const arkCaliper = resolvePackageFile("@isbatak/ark-caliper/package.json", "./src/react/caliper.tsx")

test.each(modes)(
  "ark-caliper's specialised definePrimitive compiles with no React Compiler bailouts under hookStrategy $hookStrategy, memo $memo",
  ({ hookStrategy, memo }) => {
    const zag = transform(readFileSync(arkCaliper, "utf8"), arkCaliper, { panicThreshold: "all", hookStrategy, memo })
    expect(zag.diagnostics).toEqual([])
    expect(zag.code).toContain("useCompiledMachine: useZagCaliperMachine")

    const result = reactCompile(arkCaliper, zag.code)
    expect(result.errors).toEqual([])
    expect(result.fatal).toBe(false)

    const module = machineModule(zag, arkCaliper, "useZagCaliperMachine", hookStrategy, memo)
    const hookResult = module.code === zag.code ? result : reactCompile(module.id, module.code)
    expect(hookResult.errors).toEqual([])
    expect(hookResult.fatal).toBe(false)
    const hook = topLevelFunctions(hookResult.code).find((fn) => fn.name === "useZagCaliperMachine")
    expect(hook?.body).toContain(" = _c(")
    expect(memoisedByReactCompiler(hookResult.code, "useZagCaliperMachine")).toBe(true)
  },
)

test("ark-kit's hook around a compiled machine compiles with no React Compiler bailouts", () => {
  const arkKit = createRequire(arkCaliper).resolve("@isbatak/ark-kit/react")
  const usePrimitive = realpathSync(join(dirname(arkKit), "use-primitive.ts"))
  const result = reactCompile(usePrimitive, readFileSync(usePrimitive, "utf8"))
  expect(result.errors).toEqual([])
  expect(result.fatal).toBe(false)
  expect(result.code).toContain("function useCompiledMachineApi(")
})
