export {
  CarouselRoot,
  CarouselRootProvider,
  CarouselItemGroup,
  CarouselItem,
  CarouselControl,
  CarouselPrevTrigger,
  CarouselNextTrigger,
  CarouselIndicatorGroup,
  CarouselIndicator,
  CarouselIndicators,
  CarouselAutoplayTrigger,
  CarouselAutoplayIndicator,
  CarouselProgressText,
  CarouselContext,
} from "./carousel"

export type {
  CarouselRootProps,
  CarouselRootProviderProps,
  CarouselItemGroupProps,
  CarouselItemProps,
  CarouselControlProps,
  CarouselPrevTriggerProps,
  CarouselNextTriggerProps,
  CarouselIndicatorGroupProps,
  CarouselIndicatorProps,
  CarouselIndicatorsProps,
  CarouselAutoplayTriggerProps,
  CarouselAutoplayIndicatorProps,
  CarouselProgressTextProps,
  CarouselContextProps,
} from "./carousel"

export { useCarousel, useCarouselContext } from "./carousel"
export type { UseCarouselProps, UseCarouselReturn } from "./carousel"
export type {
  PlayingChangeDetails as CarouselPlayingChangeDetails,
  DragStatusDetails as CarouselDragStatusDetails,
  PageChangeDetails as CarouselPageChangeDetails,
} from "@zag-js/carousel"

export * as Carousel from "./namespace"
