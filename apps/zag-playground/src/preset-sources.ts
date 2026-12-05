import type { PresetName } from "./presets.ts"

const sources = import.meta.glob<string>("./presets/*.tsx", { query: "?raw", import: "default", eager: true })

export function presetSource(name: PresetName): string {
  const source = sources[`./presets/${name}.tsx`]
  if (source === undefined) throw new Error(`No source for the ${name} preset`)
  return source
}
