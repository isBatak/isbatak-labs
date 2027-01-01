import { defineSlotRecipe } from "@pandacss/dev"

import { inputVariants } from "./shared/input"
import { fieldLabel } from "./shared/label"
import { suggestionFieldBase, suggestionFieldSizes } from "./shared/suggestion-field"

export const autocompleteSlotRecipe = defineSlotRecipe({
  className: "autocomplete",
  description:
    "Text input that suggests completions but accepts any text; pick combobox when the value must be one of the options",
  slots: [
    "root",
    "label",
    "control",
    "input",
    "indicatorGroup",
    "trigger",
    "clearTrigger",
    "positioner",
    "content",
    "list",
    "item",
    "itemText",
    "itemDescription",
    "itemGroup",
    "itemGroupLabel",
    "separator",
    "empty",
  ],
  base: {
    ...suggestionFieldBase,
    label: fieldLabel,
    control: {
      pos: "relative",
      w: "full",
      "--field-padding-end": "var(--field-padding-x)",
      "&:has([data-autocomplete-trigger]), &:has([data-autocomplete-clear-trigger]:not([hidden]))": {
        "--field-padding-end": "calc(var(--field-indicator-size) + var(--field-padding-x) * 2)",
      },
      "&:has([data-autocomplete-trigger]):has([data-autocomplete-clear-trigger]:not([hidden]))": {
        "--field-padding-end": "calc(var(--field-indicator-size) * 2 + var(--field-padding-x) * 2 + token(spacing.1))",
      },
    },
    input: {
      "--input-height": "var(--field-height)",
      "--focus-color": "colors.colorPalette.focusRing",
      "--error-color": "colors.border.error",
      display: "flex",
      width: "full",
      minW: "0",
      h: "var(--field-height)",
      ps: "var(--field-padding-x)",
      pe: "var(--field-padding-end)",
      color: "fg",
      borderRadius: "l2",
      outline: "0",
      appearance: "none",
      textAlign: "start",
      _placeholder: {
        color: "fg.muted",
      },
      _disabled: {
        layerStyle: "disabled",
      },
    },
    indicatorGroup: {
      display: "flex",
      alignItems: "center",
      gap: "1",
      pos: "absolute",
      zIndex: "1",
      insetEnd: "0",
      top: "0",
      bottom: "0",
      pe: "var(--field-padding-x)",
      pointerEvents: "none",
    },
    trigger: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      boxSize: "var(--field-indicator-size)",
      color: "fg",
      cursor: "button",
      pointerEvents: "auto",
      outline: "0",
      borderRadius: "l1",
      focusVisibleRing: "inside",
      transitionProperty: "rotate",
      transitionDuration: "normal",
      _open: {
        rotate: "180deg",
      },
      _icon: {
        boxSize: "4",
      },
      _disabled: {
        layerStyle: "disabled",
      },
    },
    clearTrigger: {
      ...suggestionFieldBase.clearTrigger,
      _disabled: {
        layerStyle: "disabled",
      },
    },
    separator: {
      my: "var(--suggestions-padding)",
      mx: "calc(var(--suggestions-padding) * -1)",
      borderTopWidth: "1px",
      borderColor: "border.muted",
    },
  },
  variants: {
    variant: {
      outline: {
        input: inputVariants.outline,
      },
      subtle: {
        input: inputVariants.subtle,
      },
      plain: {
        input: inputVariants.plain,
      },
      flushed: {
        input: inputVariants.flushed,
        indicatorGroup: {
          pe: "0",
        },
      },
    },
    size: {
      xs: { ...suggestionFieldSizes.xs, input: { textStyle: "field.xs" } },
      sm: { ...suggestionFieldSizes.sm, input: { textStyle: "field.sm" } },
      md: { ...suggestionFieldSizes.md, input: { textStyle: "field.sm" } },
      lg: { ...suggestionFieldSizes.lg, input: { textStyle: "md" } },
    },
  },
  compoundVariants: [
    {
      variant: ["outline", "subtle", "plain"],
      css: {
        input: {
          _invalid: {
            focusRingColor: "var(--error-color)",
            borderColor: "var(--error-color)",
          },
        },
      },
    },
    {
      variant: "flushed",
      css: {
        input: {
          _invalid: {
            borderBottomColor: "var(--error-color)",
          },
        },
      },
    },
  ],
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
})
