import type { JSX } from "@solidjs/web"
import type { FieldContext as FieldState } from "@zag-js/types"
import { type Accessor, type Context, createComponent, createContext, useContext } from "solid-js"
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

const nothing = () => undefined

const FieldContext = createContext<Accessor<FieldContextValue | undefined>>(nothing)
const FieldsetContext = createContext<Accessor<FieldsetContextValue | undefined>>(nothing)

export const useFieldContext = () => useContext(FieldContext)
export const useFieldsetContext = () => useContext(FieldsetContext)

function provideApi(Context: Context<Accessor<any>>) {
  return (children: () => JSX.Element, { api }: { api: Accessor<any> }) =>
    createComponent(Context, {
      value: api,
      get children() {
        return children()
      },
    }) as JSX.Element
}

/** Makes the parts of `@zag-js/field` the field that `field` finds in the controls inside. */
export const provideField = defineTrait({ name: "provideField", provide: provideApi(FieldContext) })

/** Makes the parts of `@zag-js/fieldset` the fieldset that `field` and `fieldset` find inside. */
export const provideFieldset = defineTrait({ name: "provideFieldset", provide: provideApi(FieldsetContext) })

/** Takes `disabled` from the fieldset around, for a field or a group of controls. */
export const fieldset = defineTrait({
  name: "fieldset",
  useInput: () => {
    const context = useFieldsetContext()
    return () => ({ disabled: context()?.disabled })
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
        const field = fieldContext()
        return field ? { field, ids: options.ids?.(field.ids) } : { disabled: fieldsetContext()?.disabled }
      }
    },
  })
}
