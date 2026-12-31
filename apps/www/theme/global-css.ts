import { defineGlobalStyles } from "@pandacss/dev"

export const globalCss = defineGlobalStyles({
  html: {
    colorPalette: "gray",
  },
  "html:has([data-shell]:not([style*='display: none']))": {
    bg: "bg.shell",
  },
  ".button--variant_solid": {
    colorPalette: "orange",
  },
  body: {
    minHeight: "100dvh",
  },
  ":root": {
    viewTransitionName: "none",
  },
  "::view-transition": {
    pointerEvents: "none",
  },
})
