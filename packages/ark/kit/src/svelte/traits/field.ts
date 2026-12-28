import type { FieldContext as FieldState } from "@zag-js/types"
import { getContext, setContext } from "svelte"
import type { AnyRecord } from "../../core/types.js"
import { defineTrait } from "../define-trait.js"

/** What `field` reads from the api of `@zag-js/field`. */
export interface FieldContextValue extends FieldState {
  ids: { root: string; control: string; label: string; errorText: string; helperText: string }
}

/** What `field` and `fieldset` read from the api of `@zag-js/fieldset`. */
export interface FieldsetContextValue {
  disabled: boolean
  invalid: boolean
}

/** Read `current` where you use it, so it follows the field. */
export interface CurrentContext<T> {
  readonly current: T | undefined
}

const FieldKey = Symbol("ark-kit field")
const FieldsetKey = Symbol("ark-kit fieldset")

const nothing: CurrentContext<never> = { current: undefined }

const provideApi = (key: symbol, ctx: { readonly api: unknown }) =>
  setContext(key, {
    get current() {
      return ctx.api
    },
  })

export const useFieldContext = () =>
  getContext<CurrentContext<FieldContextValue> | undefined>(FieldKey) ?? (nothing as CurrentContext<FieldContextValue>)
export const useFieldsetContext = () =>
  getContext<CurrentContext<FieldsetContextValue> | undefined>(FieldsetKey) ??
  (nothing as CurrentContext<FieldsetContextValue>)

/** Makes the parts of `@zag-js/field` the field that `field` finds in the controls inside. */
export const provideField = defineTrait({ name: "provideField", useScope: (ctx) => provideApi(FieldKey, ctx) })

/** Makes the parts of `@zag-js/fieldset` the fieldset that `field` and `fieldset` find inside. */
export const provideFieldset = defineTrait({ name: "provideFieldset", useScope: (ctx) => provideApi(FieldsetKey, ctx) })

/** Takes `disabled` from the fieldset around, for a field or a group of controls. */
export const fieldset = defineTrait({
  name: "fieldset",
  useInput: () => {
    const context = useFieldsetContext()
    return () => ({ disabled: context.current?.disabled })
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
        const field = fieldContext.current
        return field ? { field, ids: options.ids?.(field.ids) } : { disabled: fieldsetContext.current?.disabled }
      }
    },
  })
}
