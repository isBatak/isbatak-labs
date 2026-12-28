import type { ComponentProps } from "svelte"
import { HoverCard } from "./hover-card-parts"

export { default as HoverCardRoot, type HoverCardRootProps } from "./hover-card-root.svelte"
export { default as HoverCardTrigger, type HoverCardTriggerProps } from "./hover-card-trigger.svelte"
export { default as HoverCardPositioner, type HoverCardPositionerProps } from "./hover-card-positioner.svelte"
export { default as HoverCardContent, type HoverCardContentProps } from "./hover-card-content.svelte"
export { default as HoverCardArrow, type HoverCardArrowProps } from "./hover-card-arrow.svelte"
export { default as HoverCardArrowTip, type HoverCardArrowTipProps } from "./hover-card-arrow-tip.svelte"

export const HoverCardContext = HoverCard.Context
export type HoverCardContextProps = ComponentProps<typeof HoverCard.Context>
