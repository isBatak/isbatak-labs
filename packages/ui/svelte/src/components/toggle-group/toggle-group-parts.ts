import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/toggle-group"

export const ToggleGroup = createParts(machine, { root: "div", item: "button" }, [locale, environment])
