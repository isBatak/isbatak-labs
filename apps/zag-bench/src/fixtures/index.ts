import type { ComponentType } from "react"

import DashboardArkFixture from "./dashboard-ark.tsx"
import DashboardRawFixture from "./dashboard-raw.tsx"
import PopoverArkFixture from "./popover-ark.tsx"
import PopoverRawFixture from "./popover-raw.tsx"
import TabsArkFixture from "./tabs-ark.tsx"
import TabsRawFixture from "./tabs-raw.tsx"
import TooltipArkFixture from "./tooltip-ark.tsx"
import TooltipRawFixture from "./tooltip-raw.tsx"
import type { FixtureName } from "./names.ts"
import type { FixtureProps } from "./types.ts"

export const fixtures = {
  "tabs-raw": TabsRawFixture,
  "tabs-ark": TabsArkFixture,
  "popover-raw": PopoverRawFixture,
  "popover-ark": PopoverArkFixture,
  "tooltip-raw": TooltipRawFixture,
  "tooltip-ark": TooltipArkFixture,
  "dashboard-raw": DashboardRawFixture,
  "dashboard-ark": DashboardArkFixture,
} satisfies Record<FixtureName, ComponentType<FixtureProps>>

export { isFixtureName, type FixtureName } from "./names.ts"
