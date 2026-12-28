import { createParts, eachPresence, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/navigation-menu"

export const NavigationMenu = createParts(
  machine,
  {
    root: "nav",
    list: "div",
    item: { tag: "div", scope: true, props: ["value", "disabled"] },
    trigger: { tag: "button", from: "item", props: [] },
    triggerProxy: { tag: "div", from: "item", props: [] },
    viewportProxy: { tag: "div", from: "item", props: [] },
    content: { tag: "div", from: "item", props: [] },
    link: { tag: "a", from: "item", props: ["current", "onSelect", "closeOnClick"] },
    indicator: "div",
    itemIndicator: { tag: "div", from: "item", props: [] },
    viewportPositioner: { tag: "div", scope: true, props: ["align"] },
    viewport: { tag: "div", from: "viewportPositioner", props: [], fallback: {} },
    arrow: "div",
  },
  [
    locale,
    environment,
    eachPresence({
      part: ["content", "viewport", "indicator"],
      present: (api, own) => (own.value === undefined ? api.open : api.value === own.value),
    }),
  ],
)
