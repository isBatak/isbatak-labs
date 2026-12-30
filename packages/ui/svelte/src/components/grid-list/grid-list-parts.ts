import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/gridlist"
import { labelFromGroup } from "../collection/collection-types"

export const GridList = createParts(
  machine,
  {
    root: "div",
    label: "div",
    content: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    cell: "div",
    itemIndicator: { tag: "span", from: "item", props: [] },
    itemCheckbox: { tag: "button", from: "item", props: [] },
    itemText: { tag: "span", from: "item", props: [] },
    empty: "div",
  },
  [locale, environment],
)
