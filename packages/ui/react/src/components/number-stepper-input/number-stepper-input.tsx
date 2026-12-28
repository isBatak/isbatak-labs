"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import type { ComponentProps } from "react"
import { numberStepperInput } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"

import { NumberInput, NumberInputValue } from "../number-input/number-input-parts"

const { withProvider, withContext } = createSlotRecipeContext(numberStepperInput)

export const NumberStepperInputRoot = withProvider(NumberInput.Root, "root")
export type NumberStepperInputRootProps = ComponentProps<typeof NumberStepperInputRoot>

export const NumberStepperInputRootProvider = withProvider(NumberInput.RootProvider, "root")
export type NumberStepperInputRootProviderProps = ComponentProps<typeof NumberStepperInputRootProvider>

export const NumberStepperInputLabel = withContext(NumberInput.Label, "label")
export type NumberStepperInputLabelProps = ComponentProps<typeof NumberStepperInputLabel>

export const NumberStepperInputControl = withContext(NumberInput.Control, "control")
export type NumberStepperInputControlProps = ComponentProps<typeof NumberStepperInputControl>

export const NumberStepperInputInput = withContext(NumberInput.Input, "input")
export type NumberStepperInputInputProps = ComponentProps<typeof NumberStepperInputInput>

export const NumberStepperInputValueText = withContext(NumberInputValue, "valueText")
export type NumberStepperInputValueTextProps = ComponentProps<typeof NumberStepperInputValueText>

export const NumberStepperInputDecrementTrigger = withContext(NumberInput.DecrementTrigger, "decrementTrigger")
export type NumberStepperInputDecrementTriggerProps = ComponentProps<typeof NumberStepperInputDecrementTrigger>

export const NumberStepperInputIncrementTrigger = withContext(NumberInput.IncrementTrigger, "incrementTrigger")
export type NumberStepperInputIncrementTriggerProps = ComponentProps<typeof NumberStepperInputIncrementTrigger>

export const NumberStepperInputTriggerGroup = withContext(ark.div, "triggerGroup")
export type NumberStepperInputTriggerGroupProps = ComponentProps<typeof NumberStepperInputTriggerGroup>

export const NumberStepperInputInlineLabel = withContext(ark.span, "inlineLabel", {
  defaultProps: { "data-inline-label": "" },
})
export type NumberStepperInputInlineLabelProps = ComponentProps<typeof NumberStepperInputInlineLabel>

export const NumberStepperInputHiddenInput = NumberInput.HiddenInput
export type NumberStepperInputHiddenInputProps = ComponentProps<typeof NumberStepperInputHiddenInput>

export const NumberStepperInputContext = NumberInput.Context
export type NumberStepperInputContextProps = ComponentProps<typeof NumberStepperInputContext>

export const useNumberStepperInput = NumberInput.useMachine
export const useNumberStepperInputContext = NumberInput.useContext
export type UseNumberStepperInputProps = NonNullable<Parameters<typeof useNumberStepperInput>[0]>
export type UseNumberStepperInputReturn = ReturnType<typeof useNumberStepperInput>
