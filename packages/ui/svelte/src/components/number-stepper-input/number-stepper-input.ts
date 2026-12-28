import type { ComponentProps } from "svelte"
import { NumberInput } from "../number-input/number-input-parts"

export const NumberStepperInputHiddenInput = NumberInput.HiddenInput
export type NumberStepperInputHiddenInputProps = ComponentProps<typeof NumberInput.HiddenInput>

export const NumberStepperInputContext = NumberInput.Context
export type NumberStepperInputContextProps = ComponentProps<typeof NumberInput.Context>

export const useNumberStepperInput = NumberInput.useMachine
export const useNumberStepperInputContext = NumberInput.useContext
export type UseNumberStepperInputProps = Exclude<Parameters<typeof useNumberStepperInput>[0], () => unknown>
export type UseNumberStepperInputReturn = ReturnType<typeof useNumberStepperInput>
