import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/angle-slider"

export const AngleSlider = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    thumb: "div",
    markerGroup: "div",
    marker: { tag: "div", props: ["value"] },
    valueText: "div",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)
