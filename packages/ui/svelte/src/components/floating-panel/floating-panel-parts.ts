import { createParts, environment, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/floating-panel"

export const FloatingPanel = createParts(
  machine,
  {
    trigger: "button",
    positioner: "div",
    content: "div",
    dragTrigger: "div",
    header: "div",
    title: "h2",
    control: "div",
    stageTrigger: { tag: "button", props: ["stage"] },
    closeTrigger: "button",
    body: "div",
    resizeTrigger: "div",
  },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)
