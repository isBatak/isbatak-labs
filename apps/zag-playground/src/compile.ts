import { Compiler, type Files, type Passes } from "@isbatak/zag-compiler/wasm"

import { presetSource } from "./preset-sources.ts"
import { presetPackage, type PresetName } from "./presets.ts"

export const inputPath = "/src/App.tsx"

const withCompiler = <T>(files: Files, run: (compiler: Compiler) => T): T => {
  const compiler = new Compiler(files)
  try {
    return run(compiler)
  } finally {
    compiler.free()
  }
}

export function machinePathOf(files: Files, preset: PresetName): string | undefined {
  return withCompiler(
    files,
    (compiler) =>
      compiler
        .passes(presetSource(preset), inputPath)
        .machines.find((machine) => machine.package === presetPackage(preset))?.machinePath,
  )
}

export interface MachineOverride {
  path: string
  source: string
}

export function compile(files: Files, component: string, machine: MachineOverride | null): Passes {
  const input = machine === null ? files : { ...files, [machine.path]: machine.source }
  return withCompiler(input, (compiler) => compiler.passes(component, inputPath))
}

export function formatOutput({ transform }: Passes): string {
  const modules = [`// ${inputPath}\n${transform.code}`]
  for (const hook of transform.hooks) modules.push(`// ${hook.id.replace("\0", "")}\n${hook.code}`)
  return modules.join("\n\n")
}
