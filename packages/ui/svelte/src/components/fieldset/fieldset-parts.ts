import { createParts, environment, fieldset, locale, provideFieldset } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/fieldset"

export const Fieldset = createParts(
  machine,
  {
    root: "fieldset",
    legend: "legend",
    helperText: "span",
    errorText: "span",
  },
  [locale, environment, fieldset, provideFieldset],
)
