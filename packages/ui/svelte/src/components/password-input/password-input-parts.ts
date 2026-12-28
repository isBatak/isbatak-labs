import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/password-input"

export const PasswordInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    visibilityTrigger: "button",
    indicator: "span",
  },
  [locale, environment, field({ ids: (ids) => ({ input: ids.control }) })],
)
