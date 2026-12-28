import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/pin-input"

export const PinInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: { tag: "input", props: ["index"] },
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)
