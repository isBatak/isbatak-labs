import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/toggle"

export const Toggle = createParts(machine, { root: "button", indicator: "span" }, [locale, environment])
