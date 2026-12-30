import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/number-flow"

export const NumberFlow = createParts(
  machine,
  {
    root: "span",
    valueText: "span",
    symbol: { tag: "span", props: ["segment"] },
    digit: { tag: "span", props: ["segment"] },
    digitTrack: { tag: "span", props: ["segment"] },
    digitCell: { tag: "span", props: ["segment", "cell"] },
  },
  [locale, environment],
)
