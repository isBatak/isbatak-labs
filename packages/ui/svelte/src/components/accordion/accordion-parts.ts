import { createParts, eachCollapsible, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/accordion"

export const Accordion = createParts(
  machine,
  {
    root: "div",
    item: { tag: "div", scope: true },
    itemHeader: { tag: "h3", from: "item" },
    itemTrigger: { tag: "button", from: "item" },
    itemContent: { tag: "div", from: "item" },
    itemIndicator: { tag: "div", from: "item" },
  },
  [
    locale,
    environment,
    eachCollapsible({
      item: "item",
      content: "itemContent",
      controls: ["itemTrigger"],
      open: (api, item) => api.getItemState(item).expanded,
    }),
  ],
)
