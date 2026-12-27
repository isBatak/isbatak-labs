import { ark, type HTMLArkProps, type PartComponent } from "@isbatak/ark-kit/vue"
import { field } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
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

const RequiredIndicator = defineComponent({
  name: "FieldRequiredIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const field = Field.useContext()
    return () =>
      field?.api.value.required
        ? h(Field.Indicator as Component, { ...attrs, type: "required" }, () => slots.default?.() ?? "*")
        : slots.fallback?.()
  },
}) as unknown as PartComponent<HTMLArkProps<"span">, { default?: () => any; fallback?: () => any }>

export const FieldRequiredIndicator = withContext(RequiredIndicator, "requiredIndicator")
export type FieldRequiredIndicatorProps = ComponentProps<typeof FieldRequiredIndicator>

const OptionalText = defineComponent({
  name: "FieldOptionalText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const field = Field.useContext()
    return () =>
      field?.api.value.required ? null : h(ark.span as Component, attrs, () => slots.default?.() ?? "(optional)")
  },
}) as unknown as PartComponent<HTMLArkProps<"span">, { default?: () => any }>

export const FieldOptionalText = withContext(OptionalText, "optionalText")
export type FieldOptionalTextProps = ComponentProps<typeof FieldOptionalText>

export const FieldContext = Field.Context
export type FieldContextProps = ComponentProps<typeof FieldContext>

export const useField = Field.useMachine
export const useFieldContext = Field.useContext
export type UseFieldProps = NonNullable<Parameters<typeof useField>[0]>
export type UseFieldReturn = ReturnType<typeof useField>
