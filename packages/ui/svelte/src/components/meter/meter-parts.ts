import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/meter"

export const Meter = createParts(
  machine,
  {
    root: "div",
    label: "span",
    track: "div",
    indicator: "div",
    valueText: "span",
  },
  [locale, environment],
)
