import { createParts, definePrimitive, environment, field, locale, presence } from "@isbatak/ark-kit/svelte"
import * as popover from "@zag-js/popover"
import { timeInputMachine } from "./time-input-machine"

export const TimeField = createParts(
  definePrimitive(timeInputMachine),
  {
    root: "div",
    label: { tag: "label", props: ["index"] },
    control: "div",
    segmentGroup: { tag: "div", props: ["index"], scope: true },
    segment: { tag: "span", props: ["segment", "index"], from: "segmentGroup" },
    hiddenInput: { tag: "input", props: ["index", "name"] },
  },
  [locale, environment, field()],
)

export const TimePopover = createParts(
  { ...popover, name: "time-input-popover" },
  { trigger: { tag: "button", props: ["value"] }, positioner: "div", content: "div" },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)
