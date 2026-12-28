import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/menubar"

export const Menubar = createParts(machine, { root: "div" }, [locale, environment])
