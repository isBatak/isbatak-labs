import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/select"
import { labelFromGroup } from "../collection/collection-types"

export const Select = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    trigger: "button",
    valueText: "span",
    indicator: "div",
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemIndicator: { tag: "div", from: "item", props: [] },
    hiddenSelect: "select",
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, hiddenSelect: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)
