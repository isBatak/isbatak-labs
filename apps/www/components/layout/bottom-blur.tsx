import { styled } from "styled-system/jsx"

export const BottomBlur = styled(
  "div",
  {
    base: {
      pointerEvents: "none",
      userSelect: "none",
      position: "fixed",
      insetX: "0",
      bottom: "0",
      zIndex: "docked",
      h: "150px",
      bgImage: "linear-gradient(to bottom, transparent, {colors.bg})",
      backdropFilter: "blur(4px)",
      maskImage: "linear-gradient(to top, black 50%, transparent)",
      "@supports (animation-timeline: scroll())": {
        animationName: "scroll-blur-out",
        animationTimingFunction: "linear",
        animationFillMode: "both",
        animationTimeline: "scroll(root)",
        animationRange: "calc(100% - 150px) 100%",
      },
    },
    variants: {
      split: {
        true: { right: { lg: "[50%]" } },
      },
      panel: {
        true: { insetStart: { base: "2", lg: "60" }, insetEnd: "2", bottom: "2" },
      },
    },
  },
  {
    defaultProps: {
      "aria-hidden": true,
    },
  },
)
