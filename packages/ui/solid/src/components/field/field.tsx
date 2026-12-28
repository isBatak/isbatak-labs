import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps, JSX } from "@solidjs/web"
import { omit, Show } from "solid-js"
import { field } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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
  fallback?: JSX.Element
}

function RequiredIndicator(props: RequiredIndicatorProps) {
  const scope = Field.useContext()
  const rest = omit(props, "fallback")
  return (
    <Show when={scope?.api().required} fallback={props.fallback}>
      <Field.Indicator {...rest} type="required">
        {props.children ?? "*"}
      </Field.Indicator>
    </Show>
  )
}

export const FieldRequiredIndicator = withContext(RequiredIndicator, "requiredIndicator")
export type FieldRequiredIndicatorProps = ComponentProps<typeof FieldRequiredIndicator>

function OptionalText(props: ComponentProps<typeof ark.span>) {
  const scope = Field.useContext()
  return (
    <Show when={!scope?.api().required}>
      <ark.span {...props}>{props.children ?? "(optional)"}</ark.span>
    </Show>
  )
}

export const FieldOptionalText = withContext(OptionalText, "optionalText")
export type FieldOptionalTextProps = ComponentProps<typeof FieldOptionalText>

export const FieldContext = Field.Context
export type FieldContextProps = ComponentProps<typeof FieldContext>

export const useField = Field.useMachine
export const useFieldContext = Field.useContext
export type UseFieldProps = NonNullable<Parameters<typeof useField>[0]>
export type UseFieldReturn = ReturnType<typeof useField>
