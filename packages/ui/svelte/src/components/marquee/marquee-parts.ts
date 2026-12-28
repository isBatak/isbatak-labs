import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/marquee"

export const Marquee = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    content: { tag: "div", props: ["index"] },
    edge: { tag: "div", props: ["side"] },
    item: "div",
  },
  [locale, environment],
)
