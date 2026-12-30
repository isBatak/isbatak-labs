import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import { scrollPickerMachine } from "./scroll-picker-machine"

export const ScrollPicker = createParts(
  scrollPickerMachine,
  {
    root: "div",
    label: "label",
    control: "div",
    item: { tag: "div", scope: true },
    viewport: "div",
    indicator: "div",
    hiddenInput: "input",
  },
  [locale, environment],
)
