import { defineSlotRecipe } from "@pandacss/dev"

import { fieldLabel } from "./shared/label"

const indicatorRadius = {
  borderStartRadius: "var(--scroll-picker-start-radius, {radii.l1})",
  borderEndRadius: "var(--scroll-picker-end-radius, {radii.l1})",
} as const

export const scrollPickerSlotRecipe = defineSlotRecipe({
  className: "scroll-picker",
  description:
    "Scrolling column that selects the option in its middle, such as an hour or a weight; put several side by side for a time or date",
  slots: ["root", "label", "control", "viewport", "item", "indicator"],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      gap: "1.5",
      w: "full",
      minW: "0",
      _disabled: {
        layerStyle: "disabled",
      },
    },
    label: fieldLabel,
    control: {
      "--focus-color": "colors.colorPalette.focusRing",
      minW: "14",
      w: "full",
      isolation: "isolate",
      maskImage: "linear-gradient(to bottom, transparent, black 35%, black 65%, transparent)",
    },
    viewport: {
      position: "relative",
      zIndex: "1",
      outline: "0",
      cursor: "grab",
      userSelect: "none",
      _scrollbar: {
        display: "none",
      },
      _dragging: {
        cursor: "grabbing",
      },
      _disabled: {
        cursor: "disabled",
      },
      _readOnly: {
        cursor: "default",
      },
    },
    item: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      px: "3",
      color: "fg.muted",
      whiteSpace: "nowrap",
      fontVariantNumeric: "tabular-nums",
      transitionProperty: "color",
      transitionDuration: "fast",
      _selected: {
        color: "fg",
        fontWeight: "medium",
      },
      _disabled: {
        opacity: "0.4",
      },
    },
    indicator: {
      zIndex: "0",
      _focusVisible: {
        outlineWidth: "2px",
        outlineStyle: "solid",
        outlineColor: "var(--focus-color)",
        outlineOffset: "-2px",
      },
      _invalid: {
        "--focus-color": "colors.border.error",
      },
    },
  },
  variants: {
    variant: {
      subtle: {
        indicator: {
          bg: "colorPalette.muted.alpha",
          ...indicatorRadius,
        },
      },
      outline: {
        indicator: {
          borderBlockWidth: "1px",
          borderColor: "border",
          _invalid: {
            borderColor: "border.error",
          },
        },
      },
      plain: {
        indicator: {
          ...indicatorRadius,
        },
      },
    },
    size: {
      sm: { item: { textStyle: "sm" } },
      md: { item: { textStyle: "md" } },
      lg: { item: { textStyle: "xl" } },
    },
  },
  defaultVariants: {
    variant: "subtle",
    size: "md",
  },
})
