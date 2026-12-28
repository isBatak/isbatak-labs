import { createParts, environment, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/hover-card"

export const HoverCard = createParts(
  machine,
  {
    trigger: { tag: "a", props: ["value"] },
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
  },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)
