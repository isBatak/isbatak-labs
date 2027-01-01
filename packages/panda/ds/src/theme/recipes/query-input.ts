import { defineSlotRecipe } from "@pandacss/dev"

import { fieldLabel } from "./shared/label"
import { suggestionFieldBase, suggestionFieldSizes } from "./shared/suggestion-field"

export const queryInputSlotRecipe = defineSlotRecipe({
  className: "query-input",
  description:
    "Search field for structured queries like is:open author:maya, with highlighted filters and suggestions at the caret",
  slots: [
    "root",
    "label",
    "control",
    "input",
    "highlight",
    "token",
    "clearTrigger",
    "positioner",
    "content",
    "list",
    "item",
    "itemText",
    "itemDescription",
    "itemGroup",
    "itemGroupLabel",
    "empty",
  ],
  base: {
    ...suggestionFieldBase,
    label: fieldLabel,
    control: {
      "--focus-color": "colors.colorPalette.focusRing",
      "--error-color": "colors.border.error",
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr) auto",
      alignItems: "center",
      columnGap: "1",
      w: "full",
      h: "var(--field-height)",
      px: "var(--field-padding-x)",
      borderRadius: "l2",
      cursor: "text",
      _disabled: {
        layerStyle: "disabled",
      },
    },
    highlight: {
      gridArea: "1 / 1",
      minW: "0",
      fontFamily: "mono",
      lineHeight: "calc(var(--field-height) - 2px)",
      color: "fg",
    },
    input: {
      gridArea: "1 / 1",
      w: "full",
      minW: "0",
      h: "calc(var(--field-height) - 2px)",
      p: "0",
      fontFamily: "mono",
      lineHeight: "calc(var(--field-height) - 2px)",
      bg: "transparent",
      color: "transparent",
      caretColor: "fg",
      border: "0",
      outline: "0",
      appearance: "none",
      _placeholder: {
        color: "fg.muted",
      },
      _selection: {
        color: "transparent",
        bg: "colorPalette.emphasized.alpha",
      },
    },
    token: {
      borderRadius: "xs",
      "&[data-type=key]": {
        color: "blue.fg",
      },
      "&[data-type=operator], &[data-type=negation]": {
        color: "fg.muted",
      },
      "&[data-type=value]": {
        color: "blue.fg",
        bg: "blue.subtle",
      },
      "&[data-type=phrase]": {
        color: "green.fg",
      },
      "&[data-type=logical], &[data-type=paren]": {
        color: "purple.fg",
      },
      "&[data-invalid]:not([data-active])": {
        color: "fg.error",
        bg: "transparent",
        textDecorationLine: "underline",
        textDecorationStyle: "wavy",
        textUnderlineOffset: "3px",
      },
    },
  },
  variants: {
    variant: {
      outline: {
        control: {
          bg: "transparent",
          borderWidth: "1px",
          borderColor: "border",
          focusRing: "inside",
          focusRingColor: "var(--focus-color)",
        },
      },
      subtle: {
        control: {
          borderWidth: "1px",
          borderColor: "transparent",
          bg: "colorPalette.muted.alpha",
          focusRing: "inside",
          focusRingColor: "var(--focus-color)",
        },
      },
      plain: {
        control: {
          bg: "transparent",
          borderWidth: "1px",
          borderColor: "transparent",
          focusRing: "inside",
          focusRingColor: "var(--focus-color)",
        },
      },
      flushed: {
        control: {
          bg: "transparent",
          borderBottomWidth: "1px",
          borderBottomColor: "border",
          borderRadius: "0",
          px: "0",
          _focus: {
            borderColor: "var(--focus-color)",
            boxShadow: "0px 1px 0px 0px var(--focus-color)",
            _invalid: {
              borderColor: "var(--error-color)",
              boxShadow: "0px 1px 0px 0px var(--error-color)",
            },
          },
        },
      },
    },
    size: {
      xs: { ...suggestionFieldSizes.xs, control: { fontSize: "field.xs" } },
      sm: { ...suggestionFieldSizes.sm, control: { fontSize: "field.sm" } },
      md: { ...suggestionFieldSizes.md, control: { fontSize: "field.sm" } },
      lg: { ...suggestionFieldSizes.lg, control: { fontSize: "md" } },
    },
  },
  compoundVariants: [
    {
      variant: ["outline", "subtle", "plain"],
      css: {
        control: {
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
        control: {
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
