import type { ComponentType } from "react"

import PopoverArkFixture from "./popover-ark.tsx"
import PopoverRawFixture from "./popover-raw.tsx"
import TabsArkFixture from "./tabs-ark.tsx"
import TabsRawFixture from "./tabs-raw.tsx"
import TooltipArkFixture from "./tooltip-ark.tsx"
import TooltipRawFixture from "./tooltip-raw.tsx"
import type { FixtureProps } from "./types.ts"

export const fixtures = {
  "tabs-raw": TabsRawFixture,
  "tabs-ark": TabsArkFixture,
  "popover-raw": PopoverRawFixture,
  "popover-ark": PopoverArkFixture,
  "tooltip-raw": TooltipRawFixture,
  "tooltip-ark": TooltipArkFixture,
} satisfies Record<string, ComponentType<FixtureProps>>

export type FixtureName = keyof typeof fixtures

export const isFixtureName = (name: string): name is FixtureName => Object.hasOwn(fixtures, name)
