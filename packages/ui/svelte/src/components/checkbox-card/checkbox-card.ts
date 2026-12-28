import type { ComponentProps } from "svelte"
import { Checkbox } from "../checkbox/checkbox-parts"

export const CheckboxCardHiddenInput = Checkbox.HiddenInput
export type CheckboxCardHiddenInputProps = ComponentProps<typeof Checkbox.HiddenInput>

export const CheckboxCardContext = Checkbox.Context
export type CheckboxCardContextProps = ComponentProps<typeof Checkbox.Context>

export const useCheckboxCard = Checkbox.useMachine
export const useCheckboxCardContext = Checkbox.useContext
export type UseCheckboxCardProps = Exclude<Parameters<typeof useCheckboxCard>[0], () => unknown>
export type UseCheckboxCardReturn = ReturnType<typeof useCheckboxCard>
