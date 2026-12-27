"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import type { ComponentProps, ReactNode } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { field } from "@isbatak/panda-ds/recipes"

import { Field } from "./field-parts"

const { withProvider, withContext } = createSlotRecipeContext(field)

export const FieldRoot = withProvider(Field.Root, "root")
export type FieldRootProps = ComponentProps<typeof FieldRoot>

export const FieldRootProvider = withProvider(Field.RootProvider, "root")
export type FieldRootProviderProps = ComponentProps<typeof FieldRootProvider>

export const FieldLabel = withContext(Field.Label, "label")
export type FieldLabelProps = ComponentProps<typeof FieldLabel>

export const FieldHelperText = withContext(Field.HelperText, "helperText")
export type FieldHelperTextProps = ComponentProps<typeof FieldHelperText>

export const FieldErrorText = withContext(Field.ErrorText, "errorText")
export type FieldErrorTextProps = ComponentProps<typeof FieldErrorText>

interface RequiredIndicatorProps extends Omit<ComponentProps<typeof Field.Indicator>, "type"> {
  /** What to show when the field isn't required. */
  fallback?: ReactNode
}

function RequiredIndicator({ children = "*", fallback, ...props }: RequiredIndicatorProps) {
  const required = Field.useContext()?.api.required
  if (!required) return fallback
  return (
    <Field.Indicator {...props} type="required">
      {children}
    </Field.Indicator>
  )
}

export const FieldRequiredIndicator = withContext(RequiredIndicator, "requiredIndicator")
export type FieldRequiredIndicatorProps = ComponentProps<typeof FieldRequiredIndicator>

function OptionalText({ children = "(optional)", ...props }: ComponentProps<typeof ark.span>) {
  const required = Field.useContext()?.api.required
  if (required) return null
  return <ark.span {...props}>{children}</ark.span>
}

export const FieldOptionalText = withContext(OptionalText, "optionalText")
export type FieldOptionalTextProps = ComponentProps<typeof FieldOptionalText>

export const FieldContext = Field.Context
export type FieldContextProps = ComponentProps<typeof FieldContext>

export const useField = Field.useMachine
export const useFieldContext = Field.useContext
export type UseFieldProps = NonNullable<Parameters<typeof useField>[0]>
export type UseFieldReturn = ReturnType<typeof useField>
