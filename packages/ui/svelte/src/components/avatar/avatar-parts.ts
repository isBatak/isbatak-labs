import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/avatar"

export const Avatar = createParts(machine, { root: "span", image: "img", fallback: "span" }, [locale, environment])
