"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/marquee"
import type { ComponentProps } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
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

export function MarqueeContent({ ref, ...props }: MarqueeContentProps) {
  const marquee = useMarqueeContext()
  return Array.from({ length: marquee?.api.contentCount ?? 0 }, (_, index) => (
    <StyledMarqueeContent key={index} {...props} ref={index === 0 ? ref : undefined} index={index} />
  ))
}

export const MarqueeEdge = withContext(Marquee.Edge, "edge")
export type MarqueeEdgeProps = ComponentProps<typeof MarqueeEdge>

export const MarqueeItem = withContext(Marquee.Item, "item")
export type MarqueeItemProps = ComponentProps<typeof MarqueeItem>

export const MarqueeContext = Marquee.Context
export type MarqueeContextProps = ComponentProps<typeof MarqueeContext>

export const useMarquee = Marquee.useMachine
export const useMarqueeContext = Marquee.useContext
export type UseMarqueeProps = NonNullable<Parameters<typeof useMarquee>[0]>
export type UseMarqueeReturn = ReturnType<typeof useMarquee>
