import { createParts, defineTrait, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/toc"

const markEveryVisible = defineTrait({ name: "markEveryVisible", useInput: () => ({ multiple: true }) })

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
  [locale, environment, markEveryVisible],
)
