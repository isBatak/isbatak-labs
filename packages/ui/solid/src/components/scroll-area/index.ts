export {
  ScrollAreaRoot,
  ScrollAreaRootProvider,
  ScrollAreaViewport,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaCorner,
  ScrollAreaContext,
} from "./scroll-area"

export type {
  ScrollAreaRootProps,
  ScrollAreaRootProviderProps,
  ScrollAreaViewportProps,
  ScrollAreaContentProps,
  ScrollAreaScrollbarProps,
  ScrollAreaThumbProps,
  ScrollAreaCornerProps,
  ScrollAreaContextProps,
} from "./scroll-area"

export { useScrollArea, useScrollAreaContext } from "./scroll-area"
export type { UseScrollAreaProps, UseScrollAreaReturn } from "./scroll-area"
export type {
  ScrollToDetails as ScrollAreaScrollToDetails,
  ScrollToEdge as ScrollAreaScrollToEdge,
  ScrollToEdgeDetails as ScrollAreaScrollToEdgeDetails,
} from "@zag-js/scroll-area"

export * as ScrollArea from "./namespace"
