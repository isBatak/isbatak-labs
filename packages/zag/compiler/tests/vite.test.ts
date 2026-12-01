import { fileURLToPath } from "node:url"

import { build, type Plugin, type Rollup } from "vite"

import zagCompiler, { type ZagCompilerOptions } from "../src/vite.ts"

const id = fileURLToPath(new URL("../App.tsx", import.meta.url))

const app = (body: string) => `import * as tabs from "@zag-js/tabs";
import { normalizeProps, useMachine } from "@zag-js/react";

export function Tabs() {
  ${body}
  return <div {...api.getRootProps()} />;
}
`

const tabsApp = app(`const service = useMachine(tabs.machine, { id: "t", defaultValue: "a" });
  const api = tabs.connect(service, normalizeProps);`)

const bailoutApp = app(`const service = useMachine(tabs.machine, { id: "t" });
  service.send({ type: "X" });
  const api = tabs.connect(service, normalizeProps);`)

const optedOutApp = `"use no zag";\n${tabsApp}`

const entry = (source: string): Plugin => ({
  name: "entry",
  enforce: "pre",
  resolveId: (source) => (source === "entry" ? id : null),
  load: (loaded) => (loaded === id ? source : null),
})

const run = async (source: string, options?: ZagCompilerOptions) => {
  const warnings: string[] = []
  const output = (await build({
    configFile: false,
    mode: "production",
    logLevel: "silent",
    oxc: { jsx: { runtime: "automatic" } },
    plugins: [entry(source), zagCompiler(options)],
    build: {
      write: false,
      minify: false,
      rolldownOptions: {
        input: "entry",
        preserveEntrySignatures: "strict",
        external: (source) => !source.startsWith("/") && !source.startsWith("."),
        onLog: (_level, log) => {
          if (log.plugin === "zag-compiler")
            warnings.push(`${log.loc?.file}:${log.loc?.line}:${log.loc?.column} ${log.message}`)
        },
      },
    },
  })) as Rollup.RollupOutput
  return { code: output.output[0].code, warnings }
}

test("is a pre plugin named zag-compiler", () => {
  const plugin = zagCompiler()
  expect(plugin.name).toBe("zag-compiler")
  expect(plugin.enforce).toBe("pre")
})

test("compiles a raw tabs call site in a Vite build", async () => {
  const { code, warnings } = await run(tabsApp, { panicThreshold: "all" })
  expect(warnings).toEqual([])
  expect(code).toContain("function useTabsMachine(")
  expect(code).not.toContain("tabs.connect")
})

test("prints bailouts as warnings and keeps the call site on the runtime", async () => {
  const { code, warnings } = await run(bailoutApp)
  expect(code).not.toContain("useTabsMachine")
  expect(warnings).toHaveLength(1)
  expect(warnings[0]).toContain("error[unsupported-construct]")
  expect(warnings[0]).toContain(`${id}:5:18`)
})

test("fails the build on a bailout when panicThreshold is all", async () => {
  await expect(run(bailoutApp, { panicThreshold: "all" })).rejects.toThrow(/error\[unsupported-construct\]/)
})

test("only warns about errors when panicThreshold is critical", async () => {
  const { warnings } = await run(bailoutApp, { panicThreshold: "critical" })
  expect(warnings).toHaveLength(1)
})

test("warns about opted-out components without failing the build", async () => {
  const { code, warnings } = await run(optedOutApp, { panicThreshold: "all" })
  expect(code).not.toContain("useTabsMachine")
  expect(warnings).toHaveLength(1)
  expect(warnings[0]).toContain("warning[opted-out]")
})
