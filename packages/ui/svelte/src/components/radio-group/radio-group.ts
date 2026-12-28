import type { ComponentProps } from "svelte"
import { RadioGroup } from "./radio-group-parts.svelte"

export const RadioGroupItemHiddenInput = RadioGroup.ItemHiddenInput
export type RadioGroupItemHiddenInputProps = ComponentProps<typeof RadioGroup.ItemHiddenInput>

export const RadioGroupContext = RadioGroup.Context
export type RadioGroupContextProps = ComponentProps<typeof RadioGroup.Context>

export const RadioGroupItemContext = RadioGroup.ItemContext
export type RadioGroupItemContextProps = ComponentProps<typeof RadioGroup.ItemContext>

export const useRadioGroup = RadioGroup.useMachine
export const useRadioGroupContext = RadioGroup.useContext
export const useRadioGroupItemContext = RadioGroup.useItemContext
export type UseRadioGroupProps = Exclude<Parameters<typeof useRadioGroup>[0], () => unknown>
export type UseRadioGroupReturn = ReturnType<typeof useRadioGroup>
