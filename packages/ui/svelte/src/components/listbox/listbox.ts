import type { ComponentProps } from "svelte"
import { Listbox } from "./listbox-parts"

export const ListboxContext = Listbox.Context
export type ListboxContextProps = ComponentProps<typeof Listbox.Context>

export const ListboxItemContext = Listbox.ItemContext
export type ListboxItemContextProps = ComponentProps<typeof Listbox.ItemContext>

export const useListbox = Listbox.useMachine
export const useListboxContext = Listbox.useContext
export type UseListboxProps = Exclude<Parameters<typeof useListbox>[0], () => unknown>
export type UseListboxReturn = ReturnType<typeof useListbox>
