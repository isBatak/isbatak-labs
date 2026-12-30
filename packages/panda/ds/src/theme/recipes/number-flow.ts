import { defineSlotRecipe } from "@pandacss/dev"

export const numberFlowSlotRecipe = defineSlotRecipe({
  className: "number-flow",
  description: "Number whose digits roll to the new value when it changes, such as a counter, price or live stat",
  slots: ["root", "valueText", "digit", "digitTrack", "digitCell", "symbol"],
  base: {
    root: {
      fontVariantNumeric: "tabular-nums",
      lineHeight: "1.2",
    },
    digit: {
      verticalAlign: "top",
    },
    digitCell: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: "0",
    },
  },
})
