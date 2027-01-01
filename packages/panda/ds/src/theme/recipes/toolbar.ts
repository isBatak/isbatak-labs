import { defineSlotRecipe } from "@pandacss/dev"

export const toolbarSlotRecipe = defineSlotRecipe({
  className: "toolbar",
  description:
    "Row of related controls that share one tab stop and arrow keys, such as an editor's formatting buttons; pick action-bar for a floating bar of bulk actions",
  slots: ["root", "group", "separator", "item", "link", "input"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: "1",
      maxW: "full",
      p: "var(--toolbar-padding)",
      borderRadius: "calc(var(--toolbar-radius) + var(--toolbar-padding))",
      "--toolbar-radius": "radii.l2",
      "--toolbar-padding": "spacing.1",
      _vertical: {
        flexDirection: "column",
        alignItems: "stretch",
      },
      _disabled: {
        layerStyle: "disabled",
      },
    },
    group: {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.5",
      _vertical: {
        flexDirection: "column",
        alignItems: "stretch",
      },
    },
    separator: {
      flexShrink: "0",
      alignSelf: "stretch",
      bg: "border",
      _vertical: {
        w: "1px",
        my: "1",
        mx: "0.5",
      },
      _horizontal: {
        h: "1px",
        mx: "1",
        my: "0.5",
      },
    },
    item: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: "0",
      h: "var(--toolbar-item-size)",
      minW: "var(--toolbar-item-size)",
      borderRadius: "var(--toolbar-radius)",
      color: "fg.muted",
      fontWeight: "medium",
      whiteSpace: "nowrap",
      userSelect: "none",
      appearance: "none",
      cursor: "button",
      outline: "0",
      transitionProperty: "common",
      transitionDuration: "fast",
      focusVisibleRing: "inside",
      focusRingWidth: "2px",
      _hover: {
        color: "fg",
        bg: "colorPalette.muted.alpha",
      },
      _active: {
        bg: "colorPalette.emphasized.alpha",
      },
      "&:is([data-state=on], [aria-pressed=true], [data-state=open])": {
        color: "fg",
        bg: "colorPalette.muted.alpha",
      },
      _disabled: {
        layerStyle: "disabled",
        bg: "transparent",
      },
      _icon: {
        flexShrink: "0",
        pointerEvents: "none",
        boxSize: "var(--toolbar-icon-size)",
      },
    },
    link: {
      display: "inline-flex",
      alignItems: "center",
      h: "var(--toolbar-item-size)",
      px: "2",
      borderRadius: "var(--toolbar-radius)",
      color: "fg.muted",
      fontWeight: "medium",
      whiteSpace: "nowrap",
      outline: "0",
      focusVisibleRing: "inside",
      focusRingWidth: "2px",
      _hover: {
        color: "fg",
        textDecoration: "underline",
        textUnderlineOffset: "3px",
      },
    },
    input: {
      h: "var(--toolbar-item-size)",
      w: "24",
      minW: "0",
      px: "2",
      color: "fg",
      bg: "transparent",
      borderWidth: "1px",
      borderColor: "border",
      borderRadius: "var(--toolbar-radius)",
      appearance: "none",
      outline: "0",
      focusVisibleRing: "inside",
      _disabled: {
        layerStyle: "disabled",
      },
    },
  },
  variants: {
    variant: {
      outline: {
        root: {
          bg: "bg.panel",
          borderWidth: "1px",
          borderColor: "border",
        },
      },
      subtle: {
        root: {
          bg: "bg.muted",
        },
      },
      plain: {
        root: {
          "--toolbar-padding": "0rem",
        },
      },
    },
    size: {
      xs: {
        root: { "--toolbar-item-size": "sizes.6", "--toolbar-icon-size": "sizes.3.5", textStyle: "xs" },
        input: { fontSize: "field.xs" },
        item: { px: "1.5", gap: "1" },
      },
      sm: {
        root: { "--toolbar-item-size": "sizes.7", "--toolbar-icon-size": "sizes.4", textStyle: "sm" },
        input: { fontSize: "field.sm" },
        item: { px: "1.5", gap: "1" },
      },
      md: {
        root: { "--toolbar-item-size": "sizes.8", "--toolbar-icon-size": "sizes.4", textStyle: "sm" },
        input: { fontSize: "field.sm" },
        item: { px: "2", gap: "1.5" },
      },
      lg: {
        root: { "--toolbar-item-size": "sizes.10", "--toolbar-icon-size": "sizes.5", textStyle: "md" },
        item: { px: "2.5", gap: "1.5" },
      },
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
})
