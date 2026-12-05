import LZString from "lz-string"

import { presetSource } from "./preset-sources.ts"
import { isPresetName, type PresetName } from "./presets.ts"

export interface PlaygroundState {
  preset: PresetName
  component: string
  machine: string | null
}

export const presetState = (preset: PresetName): PlaygroundState => ({
  preset,
  component: presetSource(preset),
  machine: null,
})

export const encodeState = (state: PlaygroundState) => LZString.compressToEncodedURIComponent(JSON.stringify(state))

const isState = (value: unknown): value is PlaygroundState => {
  if (typeof value !== "object" || value === null) return false
  const { preset, component, machine } = value as Record<string, unknown>
  return isPresetName(preset) && typeof component === "string" && (machine === null || typeof machine === "string")
}

export function decodeState(hash: string): PlaygroundState | null {
  const encoded = hash.replace(/^#/, "")
  if (encoded === "") return null
  const json = LZString.decompressFromEncodedURIComponent(encoded)
  if (!json) return null
  try {
    const value: unknown = JSON.parse(json)
    return isState(value) ? value : null
  } catch {
    return null
  }
}
