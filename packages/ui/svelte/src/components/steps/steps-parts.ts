import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/steps"

export const Steps = createParts(
  machine,
  {
    root: "div",
    list: "div",
    item: { tag: "div", scope: true },
    trigger: { tag: "button", from: "item" },
    indicator: { tag: "div", from: "item" },
    separator: { tag: "div", from: "item" },
    content: { tag: "div", props: machine.itemProps },
    completedContent: "div",
    previousTrigger: "button",
    nextTrigger: "button",
    skipTrigger: "button",
    progress: "div",
  },
  [locale, environment],
)
