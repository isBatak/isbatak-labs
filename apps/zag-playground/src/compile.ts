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

export const withMachine = (files: Files, machine: MachineOverride | null): Files =>
  machine === null ? files : { ...files, [machine.path]: machine.source }

export function compile(files: Files, component: string, machine: MachineOverride | null): Passes {
  return withCompiler(withMachine(files, machine), (compiler) => compiler.passes(component, inputPath))
}

export function formatOutput({ transform }: Passes): string {
  const modules = [`// ${inputPath}\n${transform.code}`]
  for (const hook of transform.hooks) modules.push(`// ${hook.id.replace("\0", "")}\n${hook.code}`)
  return modules.join("\n\n")
}

export interface PassDump {
  id: string
  label: string
  code: string
}

export function passDumps(passes: Passes): PassDump[] {
  const dumps: PassDump[] = []
  for (const machine of passes.machines) {
    const name = machine.package ?? machine.specifier
    if (machine.ir !== undefined) dumps.push({ id: `ir:${name}`, label: `Machine IR · ${name}`, code: machine.ir })
    if (machine.statechart !== undefined) {
      dumps.push({
        id: `statechart:${name}`,
        label: `Statechart JSON · ${name}`,
        code: JSON.stringify(machine.statechart, null, 2),
      })
    }
    if (machine.hook !== undefined) {
      dumps.push({ id: `hook:${name}`, label: `Phase 1 hook (unspecialised) · ${name}`, code: machine.hook })
    }
  }
  dumps.push({ id: "transform", label: `Call site · ${inputPath}`, code: passes.transform.code })
  for (const hook of passes.transform.hooks) {
    const id = hook.id.replace("\0", "")
    dumps.push({ id: `module:${id}`, label: `Hook module · ${id}`, code: hook.code })
  }
  return dumps
}

export const allDiagnostics = (passes: Passes) => [
  ...passes.machines.flatMap((machine) => machine.diagnostics),
  ...passes.transform.diagnostics,
]
