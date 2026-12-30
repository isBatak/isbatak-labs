import type { datePicker, DateInputVariantProps } from "@isbatak/panda-ds/recipes"
import { createContext } from "svelte"

export const [useDatePickerStyles, provideDatePickerStyles] = createContext<() => ReturnType<typeof datePicker>>()

export const [useDateInputVariants, provideDateInputVariants] =
  createContext<() => Pick<DateInputVariantProps, "size" | "variant">>()
