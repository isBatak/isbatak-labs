import type { FieldContext as FieldState } from "@zag-js/types"
import { createContext, useContext } from "react"
import { defineTrait } from "../define-trait"
import type { AnyRecord } from "../../core/types"

/** What `field` reads from the api of `@zag-js/field`. */
export interface FieldContextValue extends FieldState {
  ids: { root: string; control: string; label: string; errorText: string; helperText: string }
}

/** What `field` and `fieldset` read from the api of `@zag-js/fieldset`. */
export interface FieldsetContextValue {
  disabled: boolean
  invalid: boolean
}

const FieldContext = createContext<FieldContextValue | undefined>(undefined)
const FieldsetContext = createContext<FieldsetContextValue | undefined>(undefined)

export const useFieldContext = () => useContext(FieldContext)
export const useFieldsetContext = () => useContext(FieldsetContext)

/** Makes the parts of `@zag-js/field` the field that `field` finds in the controls inside. */
export const provideField = defineTrait({
  name: "provideField",
  provide: (children, { api }) => <FieldContext.Provider value={api}>{children}</FieldContext.Provider>,
})

/** Makes the parts of `@zag-js/fieldset` the fieldset that `field` and `fieldset` find inside. */
export const provideFieldset = defineTrait({
  name: "provideFieldset",
  provide: (children, { api }) => <FieldsetContext.Provider value={api}>{children}</FieldsetContext.Provider>,
})

/** Takes `disabled` from the fieldset around, for a field or a group of controls. */
export const fieldset = defineTrait({
  name: "fieldset",
  useInput: () => ({ disabled: useFieldsetContext()?.disabled }),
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
      const field = useFieldContext()
      const fieldset = useFieldsetContext()
      return field ? { field, ids: options.ids?.(field.ids) } : { disabled: fieldset?.disabled }
    },
  })
}
