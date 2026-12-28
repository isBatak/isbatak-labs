import { createParts, defineTrait, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/radio-group"
import { onMount } from "svelte"

const beforeHydration = defineTrait({
  name: "beforeHydration",
  useScope: () => {
    let before = $state(true)
    onMount(() => {
      before = false
    })
    return () => before
  },
  part: (part, { state }) =>
    part === "item" ? () => (state?.() ? { props: { "data-ssr": "" } } : undefined) : undefined,
})

export const RadioGroup = createParts(
  machine,
  {
    root: "div",
    label: "span",
    item: { tag: "label", scope: true },
    itemText: { tag: "span", from: "item" },
    itemControl: { tag: "div", from: "item" },
    itemHiddenInput: { tag: "input", from: "item" },
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label }) }), beforeHydration],
)
