import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/autocomplete"
import { labelFromGroup } from "../collection/collection-types"

export const Autocomplete = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    trigger: "button",
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    separator: "div",
    empty: "div",
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, input: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)
