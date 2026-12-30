import type { queryInput } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useQueryInputStyles, provideQueryInputStyles] = createContext<() => ReturnType<typeof queryInput>>()
