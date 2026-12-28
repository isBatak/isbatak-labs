import type { ComponentProps } from "svelte"
import { Marquee } from "./marquee-parts"

export { default as MarqueeRoot, type MarqueeRootProps } from "./marquee-root.svelte"
export { default as MarqueeRootProvider, type MarqueeRootProviderProps } from "./marquee-root-provider.svelte"
export { default as MarqueeViewport, type MarqueeViewportProps } from "./marquee-viewport.svelte"
export { default as MarqueeContent, type MarqueeContentProps } from "./marquee-content.svelte"
export { default as MarqueeEdge, type MarqueeEdgeProps } from "./marquee-edge.svelte"
export { default as MarqueeItem, type MarqueeItemProps } from "./marquee-item.svelte"

export const MarqueeContext = Marquee.Context
export type MarqueeContextProps = ComponentProps<typeof Marquee.Context>

export const useMarquee = Marquee.useMachine
export const useMarqueeContext = Marquee.useContext
export type UseMarqueeProps = Exclude<Parameters<typeof useMarquee>[0], () => unknown>
export type UseMarqueeReturn = ReturnType<typeof useMarquee>
