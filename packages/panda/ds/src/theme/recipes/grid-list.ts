import { defineSlotRecipe } from "@pandacss/dev"

import { fieldLabel } from "./shared/label"

export const gridListSlotRecipe = defineSlotRecipe({
  className: "grid-list",
  description:
    "List of rows that people select or open, where a row can hold its own buttons and fields; pick listbox when rows are only text",
  slots: [
    "root",
    "label",
    "content",
    "itemGroup",
    "itemGroupLabel",
    "item",
    "cell",
    "itemCheckbox",
    "itemIndicator",
    "itemText",
    "empty",
  ],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      gap: "1.5",
      width: "full",
    },
    label: fieldLabel,
    content: {
      display: "flex",
      flexDirection: "column",
      gap: "0.5",
      maxH: "96",
      p: "1",
      overflowY: "auto",
      outline: "0",
      scrollPadding: "1",
      focusVisibleRing: "inside",
      "&[data-layout=grid]": {
        display: "grid",
        gridTemplateColumns: "repeat(var(--column-count), minmax(0, 1fr))",
        gap: "2",
      },
    },
    itemGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "0.5",
      mt: "1.5",
      _first: {
        mt: "0",
      },
    },
    itemGroupLabel: {
      px: "var(--grid-list-item-padding-x)",
      py: "1.5",
      fontWeight: "medium",
      color: "fg.muted",
    },
    item: {
      display: "flex",
      position: "relative",
      flexShrink: "0",
      minH: "var(--grid-list-item-height)",
      px: "var(--grid-list-item-padding-x)",
      py: "var(--grid-list-item-padding-y)",
      color: "fg",
      textAlign: "start",
      borderRadius: "l1",
      cursor: "button",
      userSelect: "none",
      outline: "0",
      focusVisibleRing: "inside",
      focusRingWidth: "2px",
      transitionProperty: "colors",
      transitionDuration: "fast",
      _disabled: {
        layerStyle: "disabled",
      },
      _hover: {
        bg: "colorPalette.subtle.alpha",
      },
    },
    cell: {
      display: "flex",
      alignItems: "center",
      gap: "2.5",
      flex: "1",
      minW: "0",
      "[data-layout=grid] &": {
        flexDirection: "column",
        alignItems: "stretch",
      },
    },
    itemCheckbox: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: "0",
      boxSize: "var(--grid-list-checkbox-size)",
      borderWidth: "1px",
      borderColor: "border.emphasized",
      borderRadius: "l1",
      color: "colorPalette.contrast",
      cursor: "checkbox",
      outline: "0",
      focusVisibleRing: "outside",
      _checked: {
        bg: "colorPalette.solid",
        borderColor: "colorPalette.solid",
      },
      _disabled: {
        cursor: "disabled",
      },
    },
    itemIndicator: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: "0",
      _icon: {
        boxSize: "3.5",
      },
      _hidden: {
        display: "none",
      },
    },
    itemText: {
      flex: "1",
      minW: "0",
      truncate: true,
    },
    empty: {
      gridColumn: "1 / -1",
      py: "6",
      textAlign: "center",
      color: "fg.muted",
      _hidden: {
        display: "none",
      },
    },
  },
  variants: {
    variant: {
      subtle: {
        content: {
          bg: "bg.panel",
          borderWidth: "1px",
          borderRadius: "l2",
        },
        item: {
          _selected: {
            bg: "colorPalette.muted.alpha",
          },
        },
      },
      solid: {
        content: {
          bg: "bg.panel",
          borderWidth: "1px",
          borderRadius: "l2",
        },
        item: {
          _selected: {
            bg: "colorPalette.solid",
            color: "colorPalette.contrast",
          },
        },
        itemCheckbox: {
          _checked: {
            bg: "colorPalette.contrast",
            borderColor: "colorPalette.contrast",
            color: "colorPalette.solid",
          },
        },
      },
      plain: {
        content: {
          p: "0",
        },
        item: {
          _selected: {
            bg: "colorPalette.muted.alpha",
          },
        },
      },
    },
    size: {
      sm: {
        root: {
          "--grid-list-item-height": "sizes.8",
          "--grid-list-item-padding-x": "spacing.2",
          "--grid-list-item-padding-y": "spacing.1",
          "--grid-list-checkbox-size": "sizes.4",
        },
        content: {
          textStyle: "sm",
        },
      },
      md: {
        root: {
          "--grid-list-item-height": "sizes.10",
          "--grid-list-item-padding-x": "spacing.3",
          "--grid-list-item-padding-y": "spacing.1.5",
          "--grid-list-checkbox-size": "sizes.4",
        },
        content: {
          textStyle: "sm",
        },
      },
      lg: {
        root: {
          "--grid-list-item-height": "sizes.12",
          "--grid-list-item-padding-x": "spacing.3.5",
          "--grid-list-item-padding-y": "spacing.2",
          "--grid-list-checkbox-size": "sizes.5",
        },
        content: {
          textStyle: "md",
        },
      },
    },
  },
  defaultVariants: {
    variant: "subtle",
    size: "md",
  },
})
