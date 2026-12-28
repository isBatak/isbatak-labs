import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/svelte"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import * as machine from "@zag-js/splitter"

const primitive = definePrimitive({
  ...machine,
  connect: <T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) => {
    const api = machine.connect(service, normalize)
    return { ...api, getResizeTriggerIndicatorProps: api.getResizeTriggerIndicator }
  },
})

export const Splitter = createParts(
  primitive,
  {
    root: "div",
    panel: "div",
    resizeTrigger: { tag: "button", scope: true },
    resizeTriggerIndicator: { tag: "div", from: "resizeTrigger" },
  },
  [locale, environment],
)
