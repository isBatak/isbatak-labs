import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/marquee"
import { type Component, defineComponent, type FunctionalComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { marquee } from "@isbatak/panda-ds/recipes"

const Marquee = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    content: { tag: "div", props: ["index"] },
    edge: { tag: "div", props: ["side"] },
    item: "div",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(marquee)

export const MarqueeRoot = withProvider(Marquee.Root, "root")
export type MarqueeRootProps = ComponentProps<typeof MarqueeRoot>

export const MarqueeRootProvider = withProvider(Marquee.RootProvider, "root")
export type MarqueeRootProviderProps = ComponentProps<typeof MarqueeRootProvider>

export const MarqueeViewport = withContext(Marquee.Viewport, "viewport")
export type MarqueeViewportProps = ComponentProps<typeof MarqueeViewport>

const StyledMarqueeContent = withContext(Marquee.Content, "content")
export type MarqueeContentProps = Omit<ComponentProps<typeof StyledMarqueeContent>, "index">

export const MarqueeContent = defineComponent({
  name: "MarqueeContent",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Marquee.useContext()!
    return () =>
      Array.from({ length: api.value.contentCount }, (_, index) =>
        h(StyledMarqueeContent as Component, { key: index, ...attrs, index }, slots),
      )
  },
}) as unknown as FunctionalComponent<MarqueeContentProps>

export const MarqueeEdge = withContext(Marquee.Edge, "edge")
export type MarqueeEdgeProps = ComponentProps<typeof MarqueeEdge>

export const MarqueeItem = withContext(Marquee.Item, "item")
export type MarqueeItemProps = ComponentProps<typeof MarqueeItem>

export const MarqueeContext = Marquee.Context
export type MarqueeContextProps = ComponentProps<typeof Marquee.Context>

export const useMarquee = Marquee.useMachine
export const useMarqueeContext = Marquee.useContext
export type UseMarqueeProps = NonNullable<Parameters<typeof useMarquee>[0]>
export type UseMarqueeReturn = ReturnType<typeof useMarquee>
