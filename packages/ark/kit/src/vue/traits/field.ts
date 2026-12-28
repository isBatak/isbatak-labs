import type { FieldContext as FieldState } from "@zag-js/types"
import { computed, type ComputedRef, inject, type InjectionKey, provide } from "vue"
import type { AnyRecord } from "../../core/types"
import { defineTrait } from "../define-trait"

/** What `field` reads from the api of `@zag-js/field`. */
export interface FieldContextValue extends FieldState {
  ids: { root: string; control: string; label: string; errorText: string; helperText: string }
}

/** What `field` and `fieldset` read from the api of `@zag-js/fieldset`. */
export interface FieldsetContextValue {
  disabled: boolean
  invalid: boolean
}

const FieldKey: InjectionKey<ComputedRef<FieldContextValue>> = Symbol("ark-kit field")
const FieldsetKey: InjectionKey<ComputedRef<FieldsetContextValue>> = Symbol("ark-kit fieldset")

const nothing = computed(() => undefined)

export const useFieldContext = (): ComputedRef<FieldContextValue | undefined> => inject(FieldKey, nothing as never)
export const useFieldsetContext = (): ComputedRef<FieldsetContextValue | undefined> =>
  inject(FieldsetKey, nothing as never)

/** Makes the parts of `@zag-js/field` the field that `field` finds in the controls inside. */
export const provideField = defineTrait({ name: "provideField", useScope: ({ api }) => provide(FieldKey, api) })

/** Makes the parts of `@zag-js/fieldset` the fieldset that `field` and `fieldset` find inside. */
export const provideFieldset = defineTrait({
  name: "provideFieldset",
  useScope: ({ api }) => provide(FieldsetKey, api),
})

/** Takes `disabled` from the fieldset around, for a field or a group of controls. */
export const fieldset = defineTrait({
  name: "fieldset",
  useInput: () => {
    const context = useFieldsetContext()
    return () => ({ disabled: context.value?.disabled })
  },
})

export interface FieldOptions {
  /** Maps the field's ids to the machine's `ids`, such as `{ label: ids.label, hiddenInput: ids.control }`. */
  ids?: ((ids: FieldContextValue["ids"]) => AnyRecord) | undefined
}

/**
 * Connects a form control to the field around it: the machine takes the field's state, label and descriptions through
 * its `field` prop. Without a field, takes `disabled` from the fieldset.
 */
export function field(options: FieldOptions = {}) {
  return defineTrait({
    name: "field",
    useInput: () => {
      const fieldContext = useFieldContext()
      const fieldsetContext = useFieldsetContext()
      return () => {
        const field = fieldContext.value
        return field ? { field, ids: options.ids?.(field.ids) } : { disabled: fieldsetContext.value?.disabled }
      }
    },
  })
}
