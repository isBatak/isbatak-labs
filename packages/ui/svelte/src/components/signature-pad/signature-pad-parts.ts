import { createParts, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/signature-pad"

export const SignaturePad = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    segment: "svg",
    guide: "div",
    clearTrigger: "button",
    hiddenInput: { tag: "input", props: ["value"] },
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)
