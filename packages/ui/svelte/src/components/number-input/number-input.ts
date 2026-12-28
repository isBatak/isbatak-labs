import type { ComponentProps } from "svelte"
import { NumberInput } from "./number-input-parts"

export const NumberInputHiddenInput = NumberInput.HiddenInput
export type NumberInputHiddenInputProps = ComponentProps<typeof NumberInput.HiddenInput>

export const NumberInputContext = NumberInput.Context
export type NumberInputContextProps = ComponentProps<typeof NumberInput.Context>

export const useNumberInput = NumberInput.useMachine
export const useNumberInputContext = NumberInput.useContext
export type UseNumberInputProps = Exclude<Parameters<typeof useNumberInput>[0], () => unknown>
export type UseNumberInputReturn = ReturnType<typeof useNumberInput>
