import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/toc"

export const Toc = createParts(
  machine,
  {
    root: "div",
    title: "h2",
    list: "ul",
    item: { tag: "li", scope: true },
    link: { tag: "a", from: "item" },
    indicator: "div",
  },
  [locale, environment],
)
