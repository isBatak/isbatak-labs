import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { BottomBlur } from "../bottom-blur"
import { SiteFooter } from "../site-footer"
import { SiteHeader } from "../site-header"
import { ToolbarCover } from "./toolbar-cover"

export const DocsPageRoot = styled(
  "div",
  {
    base: {
      bg: "bg.shell",
      pt: { base: "calc({sizes.header} + {sizes.subnav})", lg: "0" },
    },
  },
  { defaultProps: { "data-shell": "" } },
)

export function DocsPageHeader() {
  return <SiteHeader size="full" shell />
}

export const DocsPageMobileBar = styled("div", {
  base: {
    display: { base: "flex", lg: "none" },
    alignItems: "center",
    gap: "2",
    position: "fixed",
    insetX: "0",
    top: "{sizes.header}",
    zIndex: "sticky",
    h: "subnav",
    px: { base: "5", md: "10" },
    bg: "bg.shell",
  },
})

export const DocsPageMobileTitle = styled("span", {
  base: {
    textStyle: "sm",
    fontWeight: "medium",
  },
})

export const DocsPageBody = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: { base: "minmax(0, 1fr)", lg: "{sizes.60} minmax(0, 1fr)" },
  },
})

export const DocsPageSidebar = styled("aside", {
  base: {
    display: { base: "none", lg: "block" },
    position: "sticky",
    top: "{sizes.header}",
    alignSelf: "start",
    h: "calc(100dvh - {sizes.header})",
    pt: "2",
    px: "4",
  },
})

const panelHeight = {
  base: "calc(100dvh - {sizes.header} - {sizes.subnav} - {spacing.2})",
  lg: "calc(100dvh - {sizes.header} - {spacing.2})",
}

const Panel = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    minW: "0",
    minH: panelHeight,
    ms: { base: "2", lg: "0" },
    me: "2",
    mb: "2",
    isolation: "isolate",
  },
})

const PinnedLayer = styled("div", {
  base: {
    position: { base: "fixed", lg: "sticky" },
    insetX: { base: "2", lg: "auto" },
    top: {
      base: "calc({sizes.header} + {sizes.subnav})",
      lg: "{sizes.header}",
    },
    flexShrink: "0",
    h: panelHeight,
    mb: { lg: "calc({sizes.header} + {spacing.2} - 100dvh)" },
    pointerEvents: "none",
  },
})

const Frame = styled("div", {
  base: {
    position: "absolute",
    inset: "0",
    zIndex: "docked",
    borderWidth: "1px",
    borderRadius: "2xl",
    boxShadow: "0 0 0 {spacing.16} {colors.bg.shell}",
    clipPath: "inset(calc({spacing.2} * -1) calc({spacing.2} * -1) calc({spacing.16} * -1))",
  },
})

const ScrollClip = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    flex: "1",
    minW: "0",
    "--panel-height": panelHeight,
    "@supports (animation-timeline: scroll())": {
      animationName: { base: "panel-clip-start, panel-clip-end", lg: "none" },
      animationTimingFunction: "linear",
      animationFillMode: "backwards, forwards",
      animationTimeline: "scroll(root)",
      animationRange: "0px 150px, calc(100% - 150px) 100%",
    },
  },
})

export function DocsPagePanel({ children }: { children: ReactNode }) {
  return (
    <Panel>
      <ToolbarCover />
      <PinnedLayer aria-hidden zIndex="-1" bg="bg" borderRadius="2xl" />
      <PinnedLayer aria-hidden zIndex="docked">
        <BottomBlur panel />
        <Frame />
      </PinnedLayer>
      <ScrollClip>{children}</ScrollClip>
    </Panel>
  )
}

export const DocsPageContent = styled("main", {
  base: {
    flex: "1",
    minW: "0",
    isolation: "isolate",
  },
})

export function DocsPageFooter() {
  return <SiteFooter size="wide" />
}

export const DocsPageColumns = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: { base: "minmax(0, 1fr)", xl: "minmax(0, 1fr) {sizes.56}" },
    columnGap: "16",
    px: { base: "5", md: "10" },
  },
})

export const DocsPageArticle = styled("article", {
  base: {
    minW: "0",
    w: "full",
    maxW: "2xl",
    justifySelf: "center",
    pt: { base: "10", md: "14" },
    pb: "24",
  },
  variants: {
    size: {
      wide: { maxW: "4xl" },
    },
  },
})
