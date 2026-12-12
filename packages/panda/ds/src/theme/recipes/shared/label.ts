import { defineStyles } from "@pandacss/dev"

export const fieldLabel = defineStyles({
  display: "flex",
  alignItems: "center",
  gap: "1",
  textAlign: "start",
  textStyle: "label",
  color: "fg",
  userSelect: "none",
  "&[data-disabled]:not([data-disabled] *)": {
    layerStyle: "disabled",
  },
})
