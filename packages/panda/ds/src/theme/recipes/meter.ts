import { defineSlotRecipe } from "@pandacss/dev"

export const meterSlotRecipe = defineSlotRecipe({
  className: "meter",
  description:
    "Bar for a measurement in a known range, such as disk usage or battery level; pick progress for a task that completes",
  slots: ["root", "label", "track", "indicator", "valueText"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "1.5",
      width: "full",
      textStyle: "sm",
      _vertical: {
        flexDirection: "column",
        flexWrap: "nowrap",
        width: "auto",
        height: "full",
      },
    },
    label: {
      display: "inline-flex",
      alignItems: "center",
      gap: "1",
      fontWeight: "medium",
    },
    valueText: {
      color: "fg.muted",
      fontVariantNumeric: "tabular-nums",
    },
    track: {
      position: "relative",
      overflow: "hidden",
      _horizontal: {
        width: "full",
        height: "var(--meter-thickness)",
      },
      _vertical: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        flexGrow: "1",
        flexBasis: "32",
        minHeight: "0",
        width: "var(--meter-thickness)",
      },
    },
    indicator: {
      borderRadius: "inherit",
      transitionProperty: "width, height, background-color",
      transitionDuration: "slow",
      _horizontal: {
        height: "full",
      },
      _vertical: {
        width: "full",
      },
      "&[data-state=suboptimal]": {
        colorPalette: "orange",
      },
      "&[data-state=least-optimal]": {
        colorPalette: "red",
      },
    },
  },
  variants: {
    variant: {
      outline: {
        track: {
          shadow: "inset",
          bgColor: "bg.muted",
        },
        indicator: {
          bgColor: "colorPalette.solid",
        },
      },
      subtle: {
        track: {
          bgColor: "colorPalette.muted",
        },
        indicator: {
          bgColor: "colorPalette.solid/72",
        },
      },
    },
    shape: {
      square: {},
      rounded: {
        track: {
          borderRadius: "l1",
        },
      },
      full: {
        track: {
          borderRadius: "full",
        },
      },
    },
    size: {
      xs: { root: { "--meter-thickness": "sizes.1.5" } },
      sm: { root: { "--meter-thickness": "sizes.2" } },
      md: { root: { "--meter-thickness": "sizes.2.5" } },
      lg: { root: { "--meter-thickness": "sizes.3" } },
      xl: { root: { "--meter-thickness": "sizes.4" } },
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
    shape: "rounded",
  },
})
