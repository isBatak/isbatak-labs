import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/carousel"

export const Carousel = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    item: "div",
    control: "div",
    previousTrigger: "button",
    nextTrigger: "button",
    indicatorGroup: "div",
    indicator: "button",
    autoplayTrigger: "button",
    progressText: "span",
  },
  [locale, environment],
)
