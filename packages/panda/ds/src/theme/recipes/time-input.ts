import { defineSlotRecipe } from "@pandacss/dev"

import { dateInputSlotRecipe } from "./date-input"

const { base, variants } = dateInputSlotRecipe

const fieldVariants = variants!

const sizeVariant = (size: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl", paddingX: string) => ({
  segmentGroup: {
    ...fieldVariants.size![size]!.segmentGroup,
    "&&": {
      pe: "calc(var(--time-input-padding-x) + var(--time-input-padding-end))",
    },
  },
  control: {
    "--time-input-padding-x": paddingX,
  },
})

const triggerStyles = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: "0",
  boxSize: "6",
  borderRadius: "l1",
  color: "fg.muted",
  cursor: "button",
  outline: "0",
  focusVisibleRing: "inside",
  focusRingWidth: "2px",
  _hover: {
    color: "fg",
  },
  _disabled: {
    pointerEvents: "none",
  },
  _hidden: {
    display: "none",
  },
  _icon: {
    boxSize: "4",
  },
} as const

export const timeInputSlotRecipe = defineSlotRecipe({
  className: "time-input",
  description: "Segmented time entry field with a dropdown of scrolling hour and minute columns",
  slots: [
    "root",
    "label",
    "control",
    "segmentGroup",
    "segment",
    "indicatorGroup",
    "trigger",
    "clearTrigger",
    "positioner",
    "content",
    "columns",
    "column",
  ],
  base: {
    root: base!.root!,
    label: base!.label!,
    control: {
      ...base!.control,
      position: "relative",
      "--time-input-padding-end": "0px",
      "&:has([data-time-input-trigger])": {
        "--time-input-padding-end": "token(sizes.7)",
      },
      "&:has([data-time-input-trigger]):has([data-time-input-clear-trigger]:not([hidden]))": {
        "--time-input-padding-end": "token(sizes.14)",
      },
    },
    segmentGroup: base!.segmentGroup!,
    segment: {
      ...base!.segment,
      "&[data-type=literal]:first-child": {
        me: "-1",
      },
    },
    indicatorGroup: {
      position: "absolute",
      insetEnd: "var(--time-input-padding-x)",
      insetBlock: "0",
      display: "flex",
      alignItems: "center",
      gap: "1",
      zIndex: "1",
    },
    trigger: triggerStyles,
    clearTrigger: triggerStyles,
    positioner: {
      "--time-input-z-index": "zIndex.popover",
      zIndex: "calc(var(--time-input-z-index) + var(--layer-index, 0))",
    },
    content: {
      display: "flex",
      flexDirection: "column",
      p: "2",
      bg: "bg.panel",
      color: "fg",
      borderRadius: "l2",
      boxShadow: "lg",
      "--time-input-z-index": "zIndex.popover",
      zIndex: "calc(var(--time-input-z-index) + var(--layer-index, 0))",
      outline: "0",
      transformOrigin: "var(--transform-origin)",
      _open: {
        animationStyle: "scale-fade-in",
        animationDuration: "fast",
      },
      _closed: {
        animationStyle: "scale-fade-out",
        animationDuration: "faster",
      },
    },
    columns: {
      display: "flex",
      "& > :not(:first-child)": {
        "--scroll-picker-start-radius": "0px",
      },
      "& > :not(:last-child)": {
        "--scroll-picker-end-radius": "0px",
      },
    },
    column: {
      flex: "1",
    },
  },
  variants: {
    size: {
      "2xs": sizeVariant("2xs", "spacing.1.5"),
      xs: sizeVariant("xs", "spacing.1.5"),
      sm: sizeVariant("sm", "spacing.2"),
      md: sizeVariant("md", "spacing.2.5"),
      lg: sizeVariant("lg", "spacing.3.5"),
      xl: sizeVariant("xl", "spacing.4"),
      "2xl": sizeVariant("2xl", "spacing.4.5"),
    },
    variant: {
      outline: fieldVariants.variant!.outline!,
      subtle: fieldVariants.variant!.subtle!,
      plain: fieldVariants.variant!.plain!,
      flushed: { ...fieldVariants.variant!.flushed, control: { "--time-input-padding-x": "0px" } },
    },
  },
  compoundVariants: dateInputSlotRecipe.compoundVariants!,
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
})
