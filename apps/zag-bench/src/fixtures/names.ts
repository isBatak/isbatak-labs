export const fixtureNames = [
  "tabs-raw",
  "tabs-ark",
  "popover-raw",
  "popover-ark",
  "tooltip-raw",
  "tooltip-ark",
  "dashboard-raw",
  "dashboard-ark",
] as const

export type FixtureName = (typeof fixtureNames)[number]

export const isFixtureName = (name: string): name is FixtureName => (fixtureNames as readonly string[]).includes(name)
