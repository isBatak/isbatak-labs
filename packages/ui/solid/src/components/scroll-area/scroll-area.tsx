import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/scroll-area"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { scrollArea } from "@isbatak/panda-ds/recipes"

const ScrollArea = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    content: "div",
    scrollbar: { tag: "div", props: ["orientation"], scope: true },
    thumb: { tag: "div", from: "scrollbar" },
    corner: "div",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(scrollArea)

export const ScrollAreaRoot = withProvider(ScrollArea.Root, "root")
export type ScrollAreaRootProps = ComponentProps<typeof ScrollAreaRoot>

export const ScrollAreaRootProvider = withProvider(ScrollArea.RootProvider, "root")
export type ScrollAreaRootProviderProps = ComponentProps<typeof ScrollAreaRootProvider>

export const ScrollAreaViewport = withContext(ScrollArea.Viewport, "viewport")
export type ScrollAreaViewportProps = ComponentProps<typeof ScrollAreaViewport>

export const ScrollAreaContent = withContext(ScrollArea.Content, "content")
export type ScrollAreaContentProps = ComponentProps<typeof ScrollAreaContent>

export const ScrollAreaThumb = withContext(ScrollArea.Thumb, "thumb")
export type ScrollAreaThumbProps = ComponentProps<typeof ScrollAreaThumb>

const StyledScrollAreaScrollbar = withContext(ScrollArea.Scrollbar, "scrollbar")
export type ScrollAreaScrollbarProps = ComponentProps<typeof StyledScrollAreaScrollbar>

export function ScrollAreaScrollbar(props: ScrollAreaScrollbarProps) {
  const rest = omit(props, "children")
  return <StyledScrollAreaScrollbar {...rest}>{props.children ?? <ScrollAreaThumb />}</StyledScrollAreaScrollbar>
}

export const ScrollAreaCorner = withContext(ScrollArea.Corner, "corner")
export type ScrollAreaCornerProps = ComponentProps<typeof ScrollAreaCorner>

export const ScrollAreaContext = ScrollArea.Context
export type ScrollAreaContextProps = ComponentProps<typeof ScrollArea.Context>

export const useScrollArea = ScrollArea.useMachine
export const useScrollAreaContext = ScrollArea.useContext
export type UseScrollAreaProps = NonNullable<Parameters<typeof useScrollArea>[0]>
export type UseScrollAreaReturn = ReturnType<typeof useScrollArea>
