import type { ComponentProps } from "svelte"
import { Combobox } from "./combobox-parts"

export const ComboboxContext = Combobox.Context
export type ComboboxContextProps = ComponentProps<typeof Combobox.Context>

export const ComboboxItemContext = Combobox.ItemContext
export type ComboboxItemContextProps = ComponentProps<typeof Combobox.ItemContext>
export const useComboboxItemContext = Combobox.useItemContext

export const useCombobox = Combobox.useMachine
export const useComboboxContext = Combobox.useContext
export type UseComboboxProps = Exclude<Parameters<typeof useCombobox>[0], () => unknown>
export type UseComboboxReturn = ReturnType<typeof useCombobox>
