import { createParts, eachPresence, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/tabs"

export const Tabs = createParts(
  machine,
  { root: "div", list: "div", trigger: "button", content: "div", indicator: "span" },
  [
    locale,
    environment,
    eachPresence({ part: "content", present: (api, own) => api.value === own.value, immediate: true }),
  ],
)
