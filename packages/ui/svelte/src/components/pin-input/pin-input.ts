import type { ComponentProps } from "svelte"
import { PinInput } from "./pin-input-parts"

export const PinInputHiddenInput = PinInput.HiddenInput
export type PinInputHiddenInputProps = ComponentProps<typeof PinInput.HiddenInput>

export const PinInputContext = PinInput.Context
export type PinInputContextProps = ComponentProps<typeof PinInput.Context>

export const usePinInput = PinInput.useMachine
export const usePinInputContext = PinInput.useContext
export type UsePinInputProps = Exclude<Parameters<typeof usePinInput>[0], () => unknown>
export type UsePinInputReturn = ReturnType<typeof usePinInput>
