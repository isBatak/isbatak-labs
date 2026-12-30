import type { meter } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useMeterStyles, provideMeterStyles] = createContext<() => ReturnType<typeof meter>>()
