import type { ComponentProps } from "svelte"
import { Select } from "./select-parts"

export const SelectContext = Select.Context
export type SelectContextProps = ComponentProps<typeof Select.Context>

export const SelectItemContext = Select.ItemContext
export type SelectItemContextProps = ComponentProps<typeof Select.ItemContext>

export const useSelect = Select.useMachine
export const useSelectContext = Select.useContext
export type UseSelectProps = Exclude<Parameters<typeof useSelect>[0], () => unknown>
export type UseSelectReturn = ReturnType<typeof useSelect>
