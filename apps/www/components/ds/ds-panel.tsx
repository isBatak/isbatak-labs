import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { BottomBlur } from "../layout/bottom-blur"
import { SiteFooter } from "../layout/site-footer"

const Panel = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    minW: "0",
    minH: {
      base: "calc(100dvh - {sizes.header} - {sizes.subnav} - {spacing.2})",
      lg: "calc(100dvh - {sizes.header} - {spacing.2})",
    },
    ms: { base: "2", lg: "0" },
    me: "2",
    mb: "2",
    bg: "bg",
  },
})

const Frame = styled("div", {
  base: {
    position: "fixed",
    top: { base: "calc({sizes.header} + {sizes.subnav})", lg: "{sizes.header}" },
    bottom: "2",
    insetStart: { base: "2", lg: "60" },
    insetEnd: "2",
    zIndex: "docked",
    pointerEvents: "none",
    borderWidth: "1px",
    borderRadius: "2xl",
    boxShadow: "0 0 0 {spacing.16} {colors.bg.shell}",
    clipPath: "inset(calc({spacing.2} * -1))",
  },
})

export function DsPanel({ children }: { children: ReactNode }) {
  return (
    <Panel>
      <styled.main flex="1" minW="0" isolation="isolate">
        {children}
      </styled.main>
      <SiteFooter size="wide" />
      <BottomBlur panel />
      <Frame aria-hidden />
    </Panel>
  )
}
