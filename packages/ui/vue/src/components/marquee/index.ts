export {
  MarqueeRoot,
  MarqueeRootProvider,
  MarqueeViewport,
  MarqueeContent,
  MarqueeEdge,
  MarqueeItem,
  MarqueeContext,
} from "./marquee"

export type {
  MarqueeRootProps,
  MarqueeRootProviderProps,
  MarqueeViewportProps,
  MarqueeContentProps,
  MarqueeEdgeProps,
  MarqueeItemProps,
  MarqueeContextProps,
} from "./marquee"

export { useMarquee, useMarqueeContext } from "./marquee"
export type { UseMarqueeProps, UseMarqueeReturn } from "./marquee"
export type { PlayingChangeDetails as MarqueePlayingChangeDetails, Side as MarqueeSide } from "@zag-js/marquee"

export * as Marquee from "./namespace"
