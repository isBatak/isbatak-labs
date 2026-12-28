import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/number-input"

export const NumberInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    valueText: "span",
    incrementTrigger: "button",
    decrementTrigger: "button",
    scrubber: "div",
    scrubberCursor: "div",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, input: ids.control }) })],
)
