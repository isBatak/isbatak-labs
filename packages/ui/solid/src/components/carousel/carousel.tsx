import { createParts, environment, locale, ark } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/carousel"
import type { ComponentProps, JSX } from "@solidjs/web"
import { For, omit, Show, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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

export function CarouselPrevTrigger(props: CarouselPrevTriggerProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledCarouselPrevTrigger
          asChild={(triggerProps) => (
            <IconButton {...triggerProps()} variant="ghost" size="xs">
              <Icon name="chevron-left" />
            </IconButton>
          )}
          {...rest}
        />
      }
    >
      <StyledCarouselPrevTrigger {...rest}>{content()}</StyledCarouselPrevTrigger>
    </Show>
  )
}

const StyledCarouselNextTrigger = withContext(Carousel.NextTrigger, "nextTrigger")
export type CarouselNextTriggerProps = ComponentProps<typeof StyledCarouselNextTrigger>

export function CarouselNextTrigger(props: CarouselNextTriggerProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledCarouselNextTrigger
          asChild={(triggerProps) => (
            <IconButton {...triggerProps()} variant="ghost" size="xs">
              <Icon name="chevron-right" />
            </IconButton>
          )}
          {...rest}
        />
      }
    >
      <StyledCarouselNextTrigger {...rest}>{content()}</StyledCarouselNextTrigger>
    </Show>
  )
}

export const CarouselIndicatorGroup = withContext(Carousel.IndicatorGroup, "indicatorGroup")
export type CarouselIndicatorGroupProps = ComponentProps<typeof CarouselIndicatorGroup>

export const CarouselIndicator = withContext(Carousel.Indicator, "indicator")
export type CarouselIndicatorProps = ComponentProps<typeof CarouselIndicator>

export type CarouselIndicatorsProps = Omit<CarouselIndicatorProps, "index">

export function CarouselIndicators(props: CarouselIndicatorsProps) {
  const { api: context } = useCarouselContext()!
  return (
    <CarouselIndicatorGroup>
      <For keyed={false} each={context().pageSnapPoints}>
        {(_, index) => <CarouselIndicator {...props} index={index} />}
      </For>
    </CarouselIndicatorGroup>
  )
}

export const CarouselAutoplayTrigger = withContext(Carousel.AutoplayTrigger, "autoplayTrigger")
export type CarouselAutoplayTriggerProps = ComponentProps<typeof CarouselAutoplayTrigger>

const StyledCarouselAutoplayIndicator = withContext(ark.span, "autoplayIndicator")
export type CarouselAutoplayIndicatorProps = ComponentProps<typeof StyledCarouselAutoplayIndicator> & {
  /** Shown while autoplay is paused. */
  fallback?: JSX.Element | undefined
}

export function CarouselAutoplayIndicator(props: CarouselAutoplayIndicatorProps) {
  const { api } = useCarouselContext()!
  const rest = omit(props, "children", "fallback")
  return (
    <StyledCarouselAutoplayIndicator {...rest}>
      <Show when={api().isPlaying} fallback={props.fallback}>
        {props.children}
      </Show>
    </StyledCarouselAutoplayIndicator>
  )
}

const StyledCarouselProgressText = withContext(Carousel.ProgressText, "progressText")
export type CarouselProgressTextProps = ComponentProps<typeof StyledCarouselProgressText>

export function CarouselProgressText(props: CarouselProgressTextProps) {
  const { api } = useCarouselContext()!
  return (
    <StyledCarouselProgressText {...props}>
      {props.children ?? `${api().page + 1} / ${api().pageSnapPoints.length}`}
    </StyledCarouselProgressText>
  )
}

export const CarouselContext = Carousel.Context
export type CarouselContextProps = ComponentProps<typeof Carousel.Context>

export const useCarousel = Carousel.useMachine
export const useCarouselContext = Carousel.useContext
export type UseCarouselProps = NonNullable<Parameters<typeof useCarousel>[0]>
export type UseCarouselReturn = ReturnType<typeof useCarousel>
