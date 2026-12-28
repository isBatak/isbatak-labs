import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/progress"

export const Progress = createParts(
  machine,
  { root: "div", label: "span", track: "div", range: "div", valueText: "span" },
  [locale, environment],
)
