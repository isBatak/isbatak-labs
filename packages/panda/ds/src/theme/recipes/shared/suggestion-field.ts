import { defineStyles } from "@pandacss/dev"

export const suggestionFieldBase = {
  root: defineStyles({
    colorPalette: "gray",
    display: "flex",
    flexDirection: "column",
    gap: "1.5",
    width: "full",
  }),
  clearTrigger: defineStyles({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: "0",
    boxSize: "var(--field-indicator-size)",
    borderRadius: "l1",
    color: "fg",
    cursor: "button",
    pointerEvents: "auto",
    outline: "0",
    focusVisibleRing: "inside",
    _hover: {
      bg: "colorPalette.muted.alpha",
    },
    _active: {
      bg: "colorPalette.emphasized.alpha",
    },
    _icon: {
      boxSize: "3.5",
    },
    _hidden: {
      display: "none",
    },
  }),
  positioner: defineStyles({
    "--suggestions-z-index": "zIndex.popover",
    zIndex: "calc(var(--suggestions-z-index) + var(--layer-index, 0)) !important",
  }),
  content: defineStyles({
    display: "flex",
    flexDirection: "column",
    bg: "bg.panel",
    "--suggestions-z-index": "zIndex.popover",
    zIndex: "calc(var(--suggestions-z-index) + var(--layer-index, 0))",
    borderRadius: "l2",
    borderWidth: "1px",
    borderColor: "border.muted",
    outline: "0",
    maxH: "96",
    overflow: "hidden",
    p: "var(--suggestions-padding)",
    boxShadow: "md",
    _open: {
      animationStyle: "slide-fade-in",
      animationDuration: "fast",
    },
    _closed: {
      animationStyle: "slide-fade-out",
      animationDuration: "fastest",
    },
    _hidden: {
      display: "none",
    },
  }),
  list: defineStyles({
    minH: "0",
    overflowY: "auto",
    outline: "0",
    m: "calc(var(--suggestions-padding) * -1)",
    p: "var(--suggestions-padding)",
  }),
  item: defineStyles({
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "2",
    color: "fg",
    textAlign: "start",
    borderRadius: "l1",
    userSelect: "none",
    cursor: "option",
    _highlighted: {
      bg: "colorPalette.muted.alpha",
    },
    _active: {
      bg: "colorPalette.emphasized.alpha",
    },
    _disabled: {
      pointerEvents: "none",
      layerStyle: "disabled",
    },
    _icon: {
      boxSize: "4",
    },
  }),
  itemText: defineStyles({
    flex: "1",
  }),
  itemDescription: defineStyles({
    textStyle: "xs",
    color: "fg.muted",
  }),
  itemGroup: defineStyles({
    _first: {
      mt: "0",
    },
  }),
  itemGroupLabel: defineStyles({
    fontWeight: "medium",
    color: "fg.muted",
  }),
  empty: defineStyles({
    py: "2",
    textAlign: "center",
    color: "fg.muted",
    _hidden: {
      display: "none",
    },
  }),
}

export const suggestionFieldSizes = {
  xs: {
    root: defineStyles({
      "--field-height": "sizes.8",
      "--field-padding-x": "spacing.2",
      "--field-indicator-size": "sizes.4",
    }),
    content: defineStyles({ "--suggestions-padding": "spacing.1", textStyle: "xs" }),
    item: defineStyles({ px: "1.5", py: "1" }),
    itemGroup: defineStyles({ mt: "1" }),
    itemGroupLabel: defineStyles({ px: "1.5", py: "1" }),
  },
  sm: {
    root: defineStyles({
      "--field-height": "sizes.9",
      "--field-padding-x": "spacing.2.5",
      "--field-indicator-size": "sizes.5",
    }),
    content: defineStyles({ "--suggestions-padding": "spacing.1", textStyle: "sm" }),
    item: defineStyles({ px: "1.5", py: "1" }),
    itemGroup: defineStyles({ mt: "1" }),
    itemGroupLabel: defineStyles({ px: "1.5", py: "1" }),
  },
  md: {
    root: defineStyles({
      "--field-height": "sizes.10",
      "--field-padding-x": "spacing.3",
      "--field-indicator-size": "sizes.6",
    }),
    content: defineStyles({ "--suggestions-padding": "spacing.1", textStyle: "sm" }),
    item: defineStyles({ px: "2", py: "1.5" }),
    itemGroup: defineStyles({ mt: "1.5" }),
    itemGroupLabel: defineStyles({ px: "2", py: "1.5" }),
  },
  lg: {
    root: defineStyles({
      "--field-height": "sizes.12",
      "--field-padding-x": "spacing.4",
      "--field-indicator-size": "sizes.6",
    }),
    content: defineStyles({ "--suggestions-padding": "spacing.1.5", textStyle: "md" }),
    item: defineStyles({ px: "3", py: "2" }),
    itemGroup: defineStyles({ mt: "2" }),
    itemGroupLabel: defineStyles({ px: "3", py: "2" }),
  },
}
