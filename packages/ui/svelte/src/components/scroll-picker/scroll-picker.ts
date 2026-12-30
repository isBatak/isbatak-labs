import type { ComponentProps } from "svelte"
import { ScrollPicker } from "./scroll-picker-parts"

export const ScrollPickerHiddenInput = ScrollPicker.HiddenInput
export type ScrollPickerHiddenInputProps = ComponentProps<typeof ScrollPicker.HiddenInput>

export const ScrollPickerContext = ScrollPicker.Context
export type ScrollPickerContextProps = ComponentProps<typeof ScrollPicker.Context>

export const ScrollPickerItemContext = ScrollPicker.ItemContext
export type ScrollPickerItemContextProps = ComponentProps<typeof ScrollPicker.ItemContext>
export const useScrollPickerItemContext = ScrollPicker.useItemContext

export const useScrollPicker = ScrollPicker.useMachine
export const useScrollPickerContext = ScrollPicker.useContext
export type UseScrollPickerProps = Exclude<Parameters<typeof useScrollPicker>[0], () => unknown>
export type UseScrollPickerReturn = ReturnType<typeof useScrollPicker>
