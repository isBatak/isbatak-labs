import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/slider"

export const Slider = createParts(
  machine,
  {
    root: "div",
    label: "label",
    valueText: "span",
    control: "div",
    track: "div",
    range: "div",
    thumb: { tag: "div", scope: true },
    hiddenInput: { tag: "input", from: "thumb" },
    draggingIndicator: { tag: "span", from: "thumb" },
    markerGroup: "div",
    marker: "span",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label }) })],
)
