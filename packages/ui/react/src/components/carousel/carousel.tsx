"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/carousel"
import { ark } from "@isbatak/ark-kit/react/factory"
import type { ComponentProps, ReactNode } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { carousel } from "@isbatak/panda-ds/recipes"

import { IconButton } from "../button/icon-button"
import { Icon } from "../icon/icon"

const Carousel = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    item: "div",
    control: "div",
    previousTrigger: "button",
    nextTrigger: "button",
    indicatorGroup: "div",
    indicator: "button",
    autoplayTrigger: "button",
    progressText: "span",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(carousel)

export const CarouselRoot = withProvider(Carousel.Root, "root", { forwardProps: ["page"] })
export type CarouselRootProps = ComponentProps<typeof CarouselRoot>

export const CarouselRootProvider = withProvider(Carousel.RootProvider, "root")
export type CarouselRootProviderProps = ComponentProps<typeof CarouselRootProvider>

export const CarouselItemGroup = withContext(Carousel.Viewport, "itemGroup")
export type CarouselItemGroupProps = ComponentProps<typeof CarouselItemGroup>

export const CarouselItem = withContext(Carousel.Item, "item")
export type CarouselItemProps = ComponentProps<typeof CarouselItem>

export const CarouselControl = withContext(Carousel.Control, "control")
export type CarouselControlProps = ComponentProps<typeof CarouselControl>

const StyledCarouselPrevTrigger = withContext(Carousel.PreviousTrigger, "prevTrigger")
export type CarouselPrevTriggerProps = ComponentProps<typeof StyledCarouselPrevTrigger>

export function CarouselPrevTrigger({ children, ...props }: CarouselPrevTriggerProps) {
  if (children) return <StyledCarouselPrevTrigger {...props}>{children}</StyledCarouselPrevTrigger>
  return (
    <StyledCarouselPrevTrigger asChild {...props}>
      <IconButton variant="ghost" size="xs">
        <Icon name="chevron-left" />
      </IconButton>
    </StyledCarouselPrevTrigger>
  )
}

const StyledCarouselNextTrigger = withContext(Carousel.NextTrigger, "nextTrigger")
export type CarouselNextTriggerProps = ComponentProps<typeof StyledCarouselNextTrigger>

export function CarouselNextTrigger({ children, ...props }: CarouselNextTriggerProps) {
  if (children) return <StyledCarouselNextTrigger {...props}>{children}</StyledCarouselNextTrigger>
  return (
    <StyledCarouselNextTrigger asChild {...props}>
      <IconButton variant="ghost" size="xs">
        <Icon name="chevron-right" />
      </IconButton>
    </StyledCarouselNextTrigger>
  )
}

export const CarouselIndicatorGroup = withContext(Carousel.IndicatorGroup, "indicatorGroup")
export type CarouselIndicatorGroupProps = ComponentProps<typeof CarouselIndicatorGroup>

export const CarouselIndicator = withContext(Carousel.Indicator, "indicator")
export type CarouselIndicatorProps = ComponentProps<typeof CarouselIndicator>

export type CarouselIndicatorsProps = Omit<CarouselIndicatorProps, "index">

export function CarouselIndicators(props: CarouselIndicatorsProps) {
  const carousel = useCarouselContext()
  return (
    <CarouselIndicatorGroup>
      {carousel?.api.pageSnapPoints.map((_, index) => (
        <CarouselIndicator key={index} {...props} index={index} />
      ))}
    </CarouselIndicatorGroup>
  )
}

export const CarouselAutoplayTrigger = withContext(Carousel.AutoplayTrigger, "autoplayTrigger")
export type CarouselAutoplayTriggerProps = ComponentProps<typeof CarouselAutoplayTrigger>

const StyledCarouselAutoplayIndicator = withContext(ark.span, "autoplayIndicator")
export type CarouselAutoplayIndicatorProps = ComponentProps<typeof StyledCarouselAutoplayIndicator> & {
  /** Shown while autoplay is paused. */
  fallback?: ReactNode | undefined
}

export function CarouselAutoplayIndicator({ children, fallback, ...props }: CarouselAutoplayIndicatorProps) {
  const carousel = useCarouselContext()
  return (
    <StyledCarouselAutoplayIndicator {...props}>
      {carousel?.api.isPlaying ? children : fallback}
    </StyledCarouselAutoplayIndicator>
  )
}

const StyledCarouselProgressText = withContext(Carousel.ProgressText, "progressText")
export type CarouselProgressTextProps = ComponentProps<typeof StyledCarouselProgressText>

export function CarouselProgressText({ children, ...props }: CarouselProgressTextProps) {
  const carousel = useCarouselContext()
  return (
    <StyledCarouselProgressText {...props}>
      {children ?? (carousel && `${carousel.api.page + 1} / ${carousel.api.pageSnapPoints.length}`)}
    </StyledCarouselProgressText>
  )
}

export const CarouselContext = Carousel.Context
export type CarouselContextProps = ComponentProps<typeof CarouselContext>

export const useCarousel = Carousel.useMachine
export const useCarouselContext = Carousel.useContext
export type UseCarouselProps = NonNullable<Parameters<typeof useCarousel>[0]>
export type UseCarouselReturn = ReturnType<typeof useCarousel>
