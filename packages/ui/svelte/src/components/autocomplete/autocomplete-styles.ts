import type { autocomplete } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useAutocompleteStyles, provideAutocompleteStyles] = createContext<() => ReturnType<typeof autocomplete>>()
