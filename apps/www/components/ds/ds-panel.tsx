import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { BottomBlur } from "../layout/bottom-blur"
import { SiteFooter } from "../layout/site-footer"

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
  },
})

const Overlay = styled("div", {
  base: {
    position: "sticky",
    top: { base: "calc({sizes.header} + {sizes.subnav})", lg: "{sizes.header}" },
    flexShrink: "0",
    h: panelHeight,
    mb: {
      base: "calc({sizes.header} + {sizes.subnav} + {spacing.2} - 100dvh)",
      lg: "calc({sizes.header} + {spacing.2} - 100dvh)",
    },
    zIndex: "docked",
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

const ToolbarCover = styled("div", {
  base: {
    display: { lg: "none" },
    position: "sticky",
    top: "calc(100dvh - {spacing.2})",
    flexShrink: "0",
    h: "40",
    mx: "-2",
    mb: "-40",
    bg: "bg.shell",
    zIndex: "docked",
    pointerEvents: "none",
  },
})

export function DsPanel({ children }: { children: ReactNode }) {
  return (
    <Panel>
      <ToolbarCover aria-hidden />
      <Overlay aria-hidden>
        <BottomBlur panel />
        <Frame />
      </Overlay>
      <styled.main flex="1" minW="0" isolation="isolate">
        {children}
      </styled.main>
      <SiteFooter size="wide" />
    </Panel>
  )
}
