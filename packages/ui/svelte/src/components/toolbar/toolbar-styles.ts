import type { toolbar } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useToolbarStyles, provideToolbarStyles] = createContext<() => ReturnType<typeof toolbar>>()
