import type { ComponentProps } from "svelte"
import { DateInput } from "./date-input-parts"

export {
  default as DateInputSegmentContext,
  type DateInputSegmentContextProps,
} from "./date-input-segment-context.svelte"

export const DateInputHiddenInput = DateInput.HiddenInput
export type DateInputHiddenInputProps = ComponentProps<typeof DateInput.HiddenInput>

export const DateInputContext = DateInput.Context
export type DateInputContextProps = ComponentProps<typeof DateInput.Context>

export const useDateInput = DateInput.useMachine
export const useDateInputContext = DateInput.useContext
export type UseDateInputProps = Exclude<Parameters<typeof useDateInput>[0], () => unknown>
export type UseDateInputReturn = ReturnType<typeof useDateInput>
