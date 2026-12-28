import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/combobox"
import { labelFromGroup } from "../collection/collection-types"

export const Combobox = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    trigger: { tag: "button", props: ["focusable"] },
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemIndicator: { tag: "div", from: "item", props: [] },
    empty: "div",
    hiddenInput: { tag: "input", props: ["value"] },
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, input: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)
