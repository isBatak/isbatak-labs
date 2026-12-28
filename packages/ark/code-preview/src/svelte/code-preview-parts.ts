import { createParts, definePrimitive, locale } from "@isbatak/ark-kit/svelte"
import { anatomy, props } from "../core/index.js"
import { connect, machine } from "../machine.js"

export const parts = createParts(
  definePrimitive({ anatomy, machine, connect, props }),
  {
    root: "div",
    stage: "div",
    preview: "div",
    resizer: "div",
    content: "div",
    toolbar: "div",
    trigger: "button",
    themeTrigger: "button",
    dirTrigger: "button",
    copyTrigger: "button",
  },
  [locale],
)
