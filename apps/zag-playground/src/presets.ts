export const presetNames = [
  "tabs",
  "popover",
  "tooltip",
  "accordion",
  "checkbox",
  "collapsible",
  "combobox",
  "dialog",
  "menu",
  "select",
  "switch",
  "toggle-group",
] as const

export type PresetName = (typeof presetNames)[number]

export const isPresetName = (value: unknown): value is PresetName => presetNames.some((name) => name === value)

export const presetPackage = (name: PresetName) => `@zag-js/${name}`

export const playgroundPackages = [...presetNames.map(presetPackage), "@zag-js/react"]
