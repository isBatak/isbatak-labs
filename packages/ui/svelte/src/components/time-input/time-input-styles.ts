import type { timeInput } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useTimeInputStyles, provideTimeInputStyles] = createContext<() => ReturnType<typeof timeInput>>()
