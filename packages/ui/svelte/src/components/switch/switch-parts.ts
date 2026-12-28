import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/switch"

export const Switch = createParts(
  machine,
  {
    root: "label",
    label: "span",
    control: "span",
    thumb: "span",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)
