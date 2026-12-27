import { ark, defineTrait, type HTMLArkProps, useFieldsetContext } from "@isbatak/ark-kit/solid"
import { createContext, createSignal, omit, untrack, useContext } from "solid-js"

interface CheckboxGroupState {
  readonly value: string[]
  readonly full: boolean
  readonly name?: string | undefined
  readonly disabled?: boolean | undefined
  readonly invalid?: boolean | undefined
  readonly readOnly?: boolean | undefined
  toggle: (value: string) => void
}

const CheckboxGroupContext = createContext<CheckboxGroupState | null>(null)

export const checkboxGroup = defineTrait<{ value?: string }>({
  name: "checkboxGroup",
  useInput: (props) => {
    const group = useContext(CheckboxGroupContext)
    return () => {
      const { value } = props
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
}

export function CheckboxGroupBase(props: CheckboxGroupBaseProps) {
  const rest = omit(
    props,
    "value",
    "defaultValue",
    "onValueChange",
    "name",
    "disabled",
    "invalid",
    "readOnly",
    "maxSelectedValues",
  )
  const fieldset = useFieldsetContext()
  const [localValue, setLocalValue] = createSignal<string[]>(untrack(() => props.defaultValue) ?? [])
  const group: CheckboxGroupState = {
    get value() {
      return props.value ?? localValue()
    },
    get full() {
      return group.value.length >= (props.maxSelectedValues ?? Number.POSITIVE_INFINITY)
    },
    get name() {
      return props.name
    },
    get disabled() {
      return props.disabled ?? fieldset()?.disabled
    },
    get invalid() {
      return props.invalid ?? fieldset()?.invalid
    },
    get readOnly() {
      return props.readOnly
    },
    toggle(item) {
      const { value } = group
      const next = value.includes(item) ? value.filter((other) => other !== item) : [...value, item]
      setLocalValue(next)
      props.onValueChange?.(next)
    },
  }
  return (
    <CheckboxGroupContext value={group}>
      <ark.div role="group" data-checkbox-group="" {...rest} />
    </CheckboxGroupContext>
  )
}
