import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

import { initSync } from "@isbatak/zag-compiler/wasm"

import { virtualNodeModules } from "../plugins/zag-files.ts"
import { compile, formatOutput, inputPath, machinePathOf } from "../src/compile.ts"
import { presetSource } from "../src/preset-sources.ts"
import { playgroundPackages, presetNames, presetPackage } from "../src/presets.ts"

const wasmDir = dirname(createRequire(import.meta.url).resolve("@isbatak/zag-compiler/wasm"))
initSync({ module: readFileSync(join(wasmDir, "zag_compiler_wasm_bg.wasm")) })

const files = virtualNodeModules(playgroundPackages)

test("the file map holds each preset package with its @zag-js dependencies and no CommonJS twins", () => {
  for (const name of presetNames) expect(files[`/node_modules/${presetPackage(name)}/package.json`]).toBeDefined()
  expect(files["/node_modules/@zag-js/core/package.json"]).toBeDefined()
  expect(files["/node_modules/@zag-js/tabs/dist/tabs.machine.mjs"]).toBeDefined()
  expect(files["/node_modules/@zag-js/tabs/dist/tabs.machine.js"]).toBeUndefined()
})

test.each(presetNames)("the %s preset compiles to a hook module with no errors", (name) => {
  const machinePath = machinePathOf(files, name)
  expect(machinePath).toMatch(new RegExp(`^/node_modules/${presetPackage(name)}/dist/`))
  expect(files[machinePath ?? ""]).toBeDefined()

  const passes = compile(files, presetSource(name), null)
  const diagnostics = [...passes.machines.flatMap((machine) => machine.diagnostics), ...passes.transform.diagnostics]
  expect(diagnostics.filter((diagnostic) => diagnostic.severity !== "info")).toEqual([])
  expect(passes.machines.map((machine) => machine.package)).toEqual([presetPackage(name)])
  expect(passes.transform.hooks.length).toBeGreaterThan(0)
  expect(passes.transform.code).not.toContain("useMachine(")
})

test("an edited machine replaces the published one", () => {
  const path = machinePathOf(files, "tabs") ?? ""
  const source = files[path]?.replace("loopFocus: true,", 'loopFocus: true,\n      playgroundEdit: "edited",') ?? ""
  const edited = compile(files, presetSource("tabs"), { path, source })
  expect(edited.transform.diagnostics).toEqual([])
  expect(formatOutput(edited)).toContain('"edited"')
  expect(formatOutput(compile(files, presetSource("tabs"), null))).not.toContain('"edited"')
})

test("an edit the compiler cannot follow shows up as a bailout diagnostic", () => {
  const path = machinePathOf(files, "tabs") ?? ""
  const source = files[path]?.replaceAll('"focused"', '"inspecting"').replace("focused: {", "inspecting: {") ?? ""
  const edited = compile(files, presetSource("tabs"), { path, source })
  expect(edited.transform.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["unsupported-construct"])
  expect(edited.transform.hooks).toEqual([])
})

test("the output lists the call site, then every hook module", () => {
  const output = formatOutput(compile(files, presetSource("tabs"), null))
  expect(output.startsWith(`// ${inputPath}\n`)).toBe(true)
  expect(output).toMatch(/^\/\/ zag:hook\/tabs/m)
  expect(output).not.toContain("\0")
})
