import type { scrollPicker } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useScrollPickerStyles, provideScrollPickerStyles] = createContext<() => ReturnType<typeof scrollPicker>>()
