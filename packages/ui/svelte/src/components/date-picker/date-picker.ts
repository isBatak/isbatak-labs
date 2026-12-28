import type { ComponentProps } from "svelte"
import { DatePicker } from "./date-picker-parts"

export const DatePickerContext = DatePicker.Context
export type DatePickerContextProps = ComponentProps<typeof DatePicker.Context>

export const useDatePicker = DatePicker.useMachine
export const useDatePickerContext = DatePicker.useContext
export type UseDatePickerProps = Exclude<Parameters<typeof useDatePicker>[0], () => unknown>
export type UseDatePickerReturn = ReturnType<typeof useDatePicker>
