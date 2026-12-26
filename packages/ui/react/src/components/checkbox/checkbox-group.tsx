"use client"

import { defineTrait, useFieldsetContext } from "@isbatak/ark-kit/react"
import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import { createContext, type Ref, useContext, useState } from "react"

interface CheckboxGroupState {
  value: string[]
  toggle: (value: string) => void
  full: boolean
  name?: string | undefined
  disabled?: boolean | undefined
  invalid?: boolean | undefined
  readOnly?: boolean | undefined
}

const CheckboxGroupContext = createContext<CheckboxGroupState | null>(null)

export const checkboxGroup = defineTrait<{ value?: string }>({
  name: "checkboxGroup",
  useInput: ({ value }) => {
    const group = useContext(CheckboxGroupContext)
    if (!group || value === undefined) return undefined
    const checked = group.value.includes(value)
    return {
      ids: undefined,
      checked,
      name: group.name,
      disabled: group.disabled || (group.full && !checked),
      invalid: group.invalid,
      readOnly: group.readOnly,
      onCheckedChange: () => group.toggle(value),
    }
  },
})

export interface CheckboxGroupBaseProps extends Omit<HTMLArkProps<"div">, "value" | "defaultValue"> {
  /** The values of the checked checkboxes. */
  value?: string[] | undefined
  /** The values checked at first, when `value` is not set. */
  defaultValue?: string[] | undefined
  /** Called with the new values when a checkbox changes. */
  onValueChange?: ((value: string[]) => void) | undefined
  /** The name every checkbox submits under. */
  name?: string | undefined
  /** Disables every checkbox. */
  disabled?: boolean | undefined
  /** Marks every checkbox invalid. */
  invalid?: boolean | undefined
  /** Keeps people from changing any checkbox. */
  readOnly?: boolean | undefined
  /** How many can be checked. The others are disabled once it is reached. */
  maxSelectedValues?: number | undefined
  ref?: Ref<HTMLDivElement> | undefined
}

export function CheckboxGroupBase({
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  name,
  disabled,
  invalid,
  readOnly,
  maxSelectedValues = Number.POSITIVE_INFINITY,
  ...props
}: CheckboxGroupBaseProps) {
  const fieldset = useFieldsetContext()
  const [localValue, setLocalValue] = useState(defaultValue)
  const value = controlledValue ?? localValue
  const toggle = (item: string) => {
    const next = value.includes(item) ? value.filter((other) => other !== item) : [...value, item]
    setLocalValue(next)
    onValueChange?.(next)
  }
  const group = {
    value,
    toggle,
    full: value.length >= maxSelectedValues,
    name,
    disabled: disabled ?? fieldset?.disabled,
    invalid: invalid ?? fieldset?.invalid,
    readOnly,
  }
  return (
    <CheckboxGroupContext.Provider value={group}>
      <ark.div role="group" data-checkbox-group="" {...props} />
    </CheckboxGroupContext.Provider>
  )
}
