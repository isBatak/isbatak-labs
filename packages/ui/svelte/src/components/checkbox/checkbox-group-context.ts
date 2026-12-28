import { defineTrait } from "@isbatak/ark-kit/svelte"
import { getContext, setContext } from "svelte"

interface CheckboxGroupState {
  readonly value: string[]
  readonly full: boolean
  readonly name?: string | undefined
  readonly disabled?: boolean | undefined
  readonly invalid?: boolean | undefined
  readonly readOnly?: boolean | undefined
  toggle: (value: string) => void
}

const CheckboxGroupKey = Symbol("CheckboxGroup")

export const provideCheckboxGroup = (group: CheckboxGroupState) => setContext(CheckboxGroupKey, group)
export const useCheckboxGroup = () => getContext<CheckboxGroupState | undefined>(CheckboxGroupKey)

export const checkboxGroup = defineTrait<{ value?: string }>({
  name: "checkboxGroup",
  useInput: (props) => {
    const group = useCheckboxGroup()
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
