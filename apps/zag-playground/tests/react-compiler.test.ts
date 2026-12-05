import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

import { initSync } from "@isbatak/zag-compiler/wasm"
import { instantiate } from "@oxc-transform-react/binding-wasm32-wasip1/workerd"
import { transformSync } from "oxc-transform-react"

import { virtualNodeModules } from "../plugins/zag-files.ts"
import { compile, inputPath } from "../src/compile.ts"
import { presetSource } from "../src/preset-sources.ts"
import { playgroundPackages, presetNames } from "../src/presets.ts"
import { formatReactCompiled, reactCompileModules, type TransformReact } from "../src/react-compiler.ts"

const require = createRequire(import.meta.url)
const wasmDir = dirname(require.resolve("@isbatak/zag-compiler/wasm"))
initSync({ module: readFileSync(join(wasmDir, "zag_compiler_wasm_bg.wasm")) })

const files = virtualNodeModules(playgroundPackages)

const binding = await instantiate(
  WebAssembly.compile(readFileSync(require.resolve("@oxc-transform-react/binding-wasm32-wasip1/wasm.wasm"))),
)
const wasmReact: TransformReact = binding.transformSync
const nativeReact: TransformReact = transformSync

test.each(presetNames)("the %s preset compiles under React Compiler with no diagnostics", (name) => {
  const { transform } = compile(files, presetSource(name), null)
  const modules = reactCompileModules(wasmReact, transform)
  expect(modules.map((module) => module.id)).toEqual([
    inputPath,
    ...transform.hooks.map((hook) => hook.id.replace("\0", "")),
  ])
  expect(modules.flatMap((module) => module.diagnostics)).toEqual([])
  expect(modules.filter((module) => module.fatal)).toEqual([])
  for (const module of modules) expect(module.code).toContain(`from "react/compiler-runtime"`)
})

test.each(presetNames)("the wasm React Compiler matches the native one on the %s preset", (name) => {
  const { transform } = compile(files, presetSource(name), null)
  expect(reactCompileModules(wasmReact, transform)).toEqual(reactCompileModules(nativeReact, transform))
})

test("a React Compiler bailout becomes a diagnostic at its position", () => {
  const code = `import { useRef } from "react";
export function App() {
  const count = useRef(0);
  count.current += 1;
  return <p>{count.current}</p>;
}
`
  const [module] = reactCompileModules(wasmReact, { code, hooks: [], diagnostics: [], dependencies: [] })
  expect(module?.fatal).toBe(false)
  expect(module?.diagnostics[0]).toMatchObject({
    code: "react-compiler",
    severity: "error",
    line: 4,
    column: 3,
  })
  expect(module?.diagnostics[0]?.message).toMatch(/^\/src\/App\.tsx: Cannot access refs during render/)
})

test("the output lists the call site, then every hook module, with the hook id cleaned", () => {
  const output = formatReactCompiled(
    reactCompileModules(wasmReact, compile(files, presetSource("tabs"), null).transform),
  )
  expect(output.startsWith(`// ${inputPath}\n`)).toBe(true)
  expect(output).toMatch(/^\/\/ zag:hook\/tabs/m)
  expect(output).not.toContain("\0")
})
