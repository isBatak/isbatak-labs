import { defineSemanticTokens } from "@pandacss/dev"

export const fontSizes = defineSemanticTokens.fontSizes({
  field: {
    xs: {
      description: "Text in xs fields: 16px below lg, so iOS doesn't zoom in on focus",
      value: { base: "{fontSizes.md}", lg: "{fontSizes.xs}" },
    },
    sm: {
      description: "Text in sm and md fields: 16px below lg, so iOS doesn't zoom in on focus",
      value: { base: "{fontSizes.md}", lg: "{fontSizes.sm}" },
    },
  },
})
