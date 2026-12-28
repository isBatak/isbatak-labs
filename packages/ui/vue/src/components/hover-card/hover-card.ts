import { createParts, environment, locale, presence } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/hover-card"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { hoverCard } from "@isbatak/panda-ds/recipes"

const HoverCard = createParts(
  machine,
  {
    trigger: { tag: "a", props: ["value"] },
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
  },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)

const { withRootProvider, withContext } = createSlotRecipeContext(hoverCard)

export const HoverCardRoot = withRootProvider(HoverCard.Root)
export type HoverCardRootProps = ComponentProps<typeof HoverCardRoot>

export const HoverCardTrigger = withContext(HoverCard.Trigger, "trigger")
export type HoverCardTriggerProps = ComponentProps<typeof HoverCardTrigger>

export const HoverCardPositioner = withContext(HoverCard.Positioner, "positioner")
export type HoverCardPositionerProps = ComponentProps<typeof HoverCardPositioner>

export const HoverCardContent = withContext(HoverCard.Content, "content")
export type HoverCardContentProps = ComponentProps<typeof HoverCardContent>

export const HoverCardArrow = withContext(HoverCard.Arrow, "arrow")
export type HoverCardArrowProps = ComponentProps<typeof HoverCardArrow>

export const HoverCardArrowTip = withContext(HoverCard.ArrowTip, "arrowTip")
export type HoverCardArrowTipProps = ComponentProps<typeof HoverCardArrowTip>

export const HoverCardContext = HoverCard.Context
export type HoverCardContextProps = ComponentProps<typeof HoverCardContext>
