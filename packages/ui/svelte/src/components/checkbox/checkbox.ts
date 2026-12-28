import type { ComponentProps } from "svelte"
import { Checkbox } from "./checkbox-parts"

export const CheckboxHiddenInput = Checkbox.HiddenInput
export type CheckboxHiddenInputProps = ComponentProps<typeof Checkbox.HiddenInput>

export const CheckboxContext = Checkbox.Context
export type CheckboxContextProps = ComponentProps<typeof Checkbox.Context>

export const useCheckbox = Checkbox.useMachine
export const useCheckboxContext = Checkbox.useContext
export type UseCheckboxProps = Exclude<Parameters<typeof useCheckbox>[0], () => unknown>
export type UseCheckboxReturn = ReturnType<typeof useCheckbox>
