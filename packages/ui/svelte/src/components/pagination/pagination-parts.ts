import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/pagination"

export const Pagination = createParts(
  machine,
  {
    root: "nav",
    item: "button",
    ellipsis: "div",
    previousTrigger: "button",
    nextTrigger: "button",
    firstTrigger: "button",
    lastTrigger: "button",
  },
  [locale, environment],
)
