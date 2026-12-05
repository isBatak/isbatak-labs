import { defineConfig } from "@pandacss/dev"

export default defineConfig({
  designSystem: "@isbatak/panda-ds",
  preflight: true,
  jsxFramework: "react",
  include: [
    "./src/*.{ts,tsx}",
    "../../packages/ui/react/src/components/{box,button,flex,grid,loader,native-select,spinner,tabs,text}/**/*.tsx",
  ],
  exclude: [],
  outdir: "styled-system",
  globalCss: {
    "body > :is([data-popover-positioner], [data-tooltip-positioner], [data-select-positioner], [data-combobox-positioner], [data-menu-positioner]) > :is([data-popover-content], [data-tooltip-content], [data-select-content], [data-combobox-content], [data-menu-content]), body > [data-dialog-positioner] > [data-dialog-content]":
      {
        bg: "bg.panel",
        color: "fg",
        borderWidth: "1px",
        borderColor: "border",
        rounded: "l2",
        shadow: "md",
        p: "2",
        textStyle: "sm",
        listStyle: "none",
      },
    "body > :is([data-select-positioner], [data-combobox-positioner], [data-menu-positioner]) [data-highlighted]": {
      bg: "bg.muted",
    },
    "body > :is([data-select-positioner], [data-combobox-positioner], [data-menu-positioner]) :is([role=option], [role=menuitem])":
      { px: "2", py: "1", rounded: "l1", cursor: "default" },
    "body > [data-dialog-backdrop]": { position: "fixed", inset: "0", bg: "black/40" },
    "body > [data-dialog-positioner]": {
      position: "fixed",
      inset: "0",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    "body > [data-dialog-positioner] > [data-dialog-content]": { p: "6", maxW: "sm" },
    "body > [data-dialog-positioner] button, body > [data-popover-positioner] button": {
      borderWidth: "1px",
      borderColor: "border",
      rounded: "l2",
      px: "2",
      py: "1",
      mt: "2",
    },
  },
})
