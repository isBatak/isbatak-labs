import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { BottomBlur } from "../layout/bottom-blur"
import { SiteFooter } from "../layout/site-footer"
import { ToolbarCover } from "./toolbar-cover"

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

const Content = styled("div", {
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

export function DsPanel({ children }: { children: ReactNode }) {
  return (
    <Panel>
      <ToolbarCover />
      <PinnedLayer aria-hidden zIndex="-1" bg="bg" borderRadius="2xl" />
      <PinnedLayer aria-hidden zIndex="docked">
        <BottomBlur panel />
        <Frame />
      </PinnedLayer>
      <Content>
        <styled.main flex="1" minW="0" isolation="isolate">
          {children}
        </styled.main>
        <SiteFooter size="wide" />
      </Content>
    </Panel>
  )
}
