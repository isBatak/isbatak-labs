import { type UseFieldContext, useFieldContext } from "@ark-ui/react/field"
import { useFieldsetContext } from "@ark-ui/react/fieldset"
import { defineTrait } from "../define-trait"
import type { AnyRecord } from "../types"

export interface FieldOptions {
  /** Maps the field's ids to the machine's `ids`, such as `{ label: ids.label, hiddenInput: ids.control }`. */
  ids?: ((ids: UseFieldContext["ids"]) => AnyRecord) | undefined
  /** The part that gets the field's `aria-describedby`, such as `"hiddenInput"`. */
  describe?: string | undefined
}

/**
 * Takes `disabled`, `invalid`, `readOnly` and `required` from an Ark `Field`, or `disabled` and `invalid` from a
 * `Fieldset` when there is no field, and links the field's label, helper and error text to the parts.
 */
export function field(options: FieldOptions = {}) {
  return defineTrait<{}, UseFieldContext | undefined>({
    name: "field",
    useInput: () => {
      const field = useFieldContext()
      const fieldset = useFieldsetContext()
      if (!field && !fieldset) return undefined
      return {
        ids: field && options.ids?.(field.ids),
        disabled: field?.disabled || fieldset?.disabled || undefined,
        invalid: field?.invalid || fieldset?.invalid || undefined,
        readOnly: field?.readOnly || undefined,
        required: field?.required || undefined,
      }
    },
    useScope: () => useFieldContext(),
    part: (part, { state }) =>
      part === options.describe && state?.ariaDescribedby
        ? { props: { "aria-describedby": state.ariaDescribedby } }
        : undefined,
  })
}
