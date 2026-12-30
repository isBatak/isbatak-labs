import type { gridList } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useGridListStyles, provideGridListStyles] = createContext<() => ReturnType<typeof gridList>>()
