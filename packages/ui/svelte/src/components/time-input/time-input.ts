import type { ComponentProps } from "svelte"
import { TimeField } from "./time-input-parts"

export const TimeInputHiddenInput = TimeField.HiddenInput
export type TimeInputHiddenInputProps = ComponentProps<typeof TimeField.HiddenInput>

export const TimeInputContext = TimeField.Context
export type TimeInputContextProps = ComponentProps<typeof TimeField.Context>

export const useTimeInputContext = TimeField.useContext
