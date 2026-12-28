import { createParts, environment, locale, mount } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/collapsible"

export const Collapsible = createParts(machine, { root: "div", trigger: "button", content: "div", indicator: "span" }, [
  locale,
  environment,
  mount({ part: "content", visible: (api) => api.visible }),
])
