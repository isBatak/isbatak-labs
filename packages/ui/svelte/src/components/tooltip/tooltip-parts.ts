import { createParts, environment, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/tooltip"

export const Tooltip = createParts(
  machine,
  {
    trigger: { tag: "button", props: ["value"] },
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
  },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)
