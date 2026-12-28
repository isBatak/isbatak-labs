import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/scroll-area"

export const ScrollArea = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    content: "div",
    scrollbar: { tag: "div", props: ["orientation"], scope: true },
    thumb: { tag: "div", from: "scrollbar" },
    corner: "div",
  },
  [locale, environment],
)
