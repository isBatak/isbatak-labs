import { omit, Repeat } from "solid-js"
import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/marquee"
import type { ComponentProps } from "@solidjs/web"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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

export function MarqueeContent(props: MarqueeContentProps) {
  const { api } = useMarqueeContext()!
  const rest = omit(props, "ref")
  return (
    <Repeat count={api().contentCount}>
      {(index) => <StyledMarqueeContent {...rest} ref={index === 0 ? props.ref : undefined} index={index} />}
    </Repeat>
  )
}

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
