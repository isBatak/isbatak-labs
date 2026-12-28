import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/rating-group"

export const RatingGroup = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    item: { tag: "span", scope: true },
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)
