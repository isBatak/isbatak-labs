import { defineRecipe } from "@pandacss/dev"

export const inputAddonRecipe = defineRecipe({
  className: "input-addon",
  description: "Static text or element attached to the side of an input, outside its border",
  base: {
    flex: "0 0 auto",
    width: "auto",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
    alignSelf: "stretch",
    borderRadius: "l2",
  },
  variants: {
    size: {
      "2xs": {
        textStyle: "field.xs",
        px: "2",
        "--input-height": "sizes.7",
      },
      xs: {
        textStyle: "field.xs",
        px: "2",
        "--input-height": "sizes.8",
      },
      sm: {
        textStyle: "field.sm",
        px: "2.5",
        "--input-height": "sizes.9",
      },
      md: {
        textStyle: "field.sm",
        px: "3",
        "--input-height": "sizes.10",
      },
      lg: {
        textStyle: "md",
        px: "4",
        "--input-height": "sizes.11",
      },
      xl: {
        textStyle: "md",
        px: "4.5",
        "--input-height": "sizes.12",
      },
      "2xl": {
        textStyle: "lg",
        px: "5",
        "--input-height": "sizes.16",
      },
    },
    variant: {
      outline: {
        borderWidth: "1px",
        borderColor: "border",
        bg: "bg.muted",
      },
      subtle: {
        borderWidth: "1px",
        borderColor: "transparent",
        bg: "colorPalette.emphasized.alpha",
      },
      plain: {
        borderWidth: "1px",
        borderColor: "transparent",
        bg: "transparent",
      },
      flushed: {
        borderBottom: "1px solid",
        borderColor: "inherit",
        borderRadius: "0",
        px: "0",
        bg: "transparent",
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
})
