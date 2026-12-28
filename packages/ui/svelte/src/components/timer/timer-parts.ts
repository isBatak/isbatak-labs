import { createParts, environment } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/timer"

export const Timer = createParts(
  machine,
  {
    root: "div",
    area: "div",
    item: { tag: "div", props: ["type"] },
    separator: "div",
    control: "div",
    actionTrigger: { tag: "button", props: ["action"] },
  },
  [environment],
)
