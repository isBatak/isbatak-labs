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
    bg: "bg",
    isolation: "isolate",
  },
})

const StickyLayer = styled("div", {
  base: {
    position: "sticky",
    top: { base: "calc({sizes.header} + {sizes.subnav})", lg: "{sizes.header}" },
    flexShrink: "0",
    h: panelHeight,
    mb: {
      base: "calc({sizes.header} + {sizes.subnav} + {spacing.2} - 100dvh)",
      lg: "calc({sizes.header} + {spacing.2} - 100dvh)",
    },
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
    clipPath: "inset(calc({spacing.2} * -1))",
  },
})

export function DsPanel({ children }: { children: ReactNode }) {
  return (
    <Panel>
      <ToolbarCover />
      <StickyLayer aria-hidden zIndex="-1" bg="bg" borderRadius="2xl" />
      <StickyLayer aria-hidden zIndex="docked">
        <BottomBlur panel />
        <Frame />
      </StickyLayer>
      <styled.main flex="1" minW="0" isolation="isolate">
        {children}
      </styled.main>
      <SiteFooter size="wide" />
    </Panel>
  )
}
