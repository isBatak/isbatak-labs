import type { ItemVariantProps, item } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useItemStyles, provideItemStyles] = createContext<() => ReturnType<typeof item>>()
export const [useItemProps, provideItemProps, hasItemProps] = createContext<() => ItemVariantProps>()
