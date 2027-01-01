"use client"

import { useTheme } from "next-themes"
import { styled } from "styled-system/jsx"

const Cover = styled("div", {
  base: {
    display: { lg: "none" },
    position: "sticky",
    top: "calc(100dvh - {spacing.2})",
    flexShrink: "0",
    h: "2",
    mx: "-2",
    mb: "-2",
    bg: "bg.shell",
    zIndex: "docked",
    pointerEvents: "none",
    visibility: "hidden",
    "@supports (animation-timeline: scroll())": {
      visibility: "visible",
      animationName: "toolbar-cover-hide, toolbar-cover-hide",
      animationTimingFunction: "linear",
      animationFillMode: "backwards, forwards",
      animationTimeline: "scroll(root)",
      animationRange: "0px 150px, calc(100% - 150px) 100%",
    },
  },
})

export function ToolbarCover() {
  const { resolvedTheme } = useTheme()
  return <Cover key={resolvedTheme} aria-hidden />
}
