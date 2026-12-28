import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/progress"

export const ProgressCircle = createParts(
  machine,
  { root: "div", label: "span", circle: "svg", circleTrack: "circle", circleRange: "circle", valueText: "span" },
  [locale, environment],
)
