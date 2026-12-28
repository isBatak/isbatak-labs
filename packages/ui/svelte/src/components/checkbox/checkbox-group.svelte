<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export interface CheckboxGroupProps extends HTMLArkProps<"div"> {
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
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Ark, useFieldsetContext } from "@isbatak/ark-kit/svelte"
  import { css } from "@isbatak/panda-ds/css"
  import { provideCheckboxGroup } from "./checkbox-group-context"

  let {
    ref = $bindable(null),
    value = $bindable(),
    defaultValue,
    onValueChange,
    name,
    disabled,
    invalid,
    readOnly,
    maxSelectedValues = Number.POSITIVE_INFINITY,
    unstyled,
    class: className,
    ...props
  }: CheckboxGroupProps = $props()

  const fieldset = useFieldsetContext()
  const current = $derived(value ?? defaultValue ?? [])

  provideCheckboxGroup({
    get value() {
      return current
    },
    get full() {
      return current.length >= maxSelectedValues
    },
    get name() {
      return name
    },
    get disabled() {
      return disabled ?? fieldset.current?.disabled
    },
    get invalid() {
      return invalid ?? fieldset.current?.invalid
    },
    get readOnly() {
      return readOnly
    },
    toggle(item) {
      const next = current.includes(item) ? current.filter((other) => other !== item) : [...current, item]
      value = next
      onValueChange?.(next)
    },
  })
</script>

<Ark
  as="div"
  bind:ref
  role="group"
  data-checkbox-group=""
  {...props}
  class={[!unstyled && css({ display: "flex", flexDirection: "column", gap: "1.5" }), className]}
/>
