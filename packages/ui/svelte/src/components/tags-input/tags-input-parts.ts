import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/tags-input"

export const TagsInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    clearTrigger: "button",
    item: { tag: "div", scope: true },
    itemPreview: { tag: "div", from: "item" },
    itemText: { tag: "span", from: "item" },
    itemInput: { tag: "input", from: "item" },
    itemRemoveTrigger: { tag: "button", from: "item" },
    hiddenInput: { tag: "input", props: ["value"] },
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, input: ids.control }) })],
)
