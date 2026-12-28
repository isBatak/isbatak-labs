import { createParts, environment } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/clipboard"

export const Clipboard = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    trigger: "button",
    indicator: "div",
  },
  [environment],
)
