import type { numberFlow } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useNumberFlowStyles, provideNumberFlowStyles] = createContext<() => ReturnType<typeof numberFlow>>()
