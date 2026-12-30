import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/toolbar"

export const Toolbar = createParts(
  definePrimitive({
    ...machine,
    groupProps: ["value", "disabled"] as const,
    linkProps: ["value"] as const,
    inputProps: machine.itemProps,
  }),
  {
    root: "div",
    group: "div",
    separator: "div",
    item: "button",
    link: "a",
    input: "input",
  },
  [locale, environment],
)
