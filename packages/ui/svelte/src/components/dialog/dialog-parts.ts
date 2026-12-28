import { createParts, environment, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/dialog"

export const Dialog = createParts(
  machine,
  {
    trigger: { tag: "button", props: ["value"] },
    backdrop: "div",
    positioner: "div",
    content: "div",
    title: "h2",
    description: "div",
    closeTrigger: "button",
  },
  [locale, environment, presence({ parts: ["content", "backdrop"], gate: ["positioner"], controls: ["trigger"] })],
)
