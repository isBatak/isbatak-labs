import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/checkbox"
import { checkboxGroup } from "./checkbox-group-context"

export const Checkbox = createParts(
  machine,
  {
    root: "label",
    control: "div",
    label: "span",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) }), checkboxGroup],
)
