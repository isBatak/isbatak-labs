import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/listbox"
import { labelFromGroup } from "../collection/collection-types"

export const Listbox = createParts(
  machine,
  {
    root: "div",
    label: "label",
    input: { tag: "input", props: ["autoHighlight", "keyboardPriority"] },
    content: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemIndicator: { tag: "div", from: "item", props: [] },
    valueText: "span",
    empty: "div",
  },
  [locale, environment],
)
