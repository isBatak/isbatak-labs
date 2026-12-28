<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import type { DateValue } from "@zag-js/date-picker"
  import type { Snippet } from "svelte"

  export interface DatePickerValueTextRenderProps {
    value: DateValue
    index: number
    valueAsString: string
    remove: () => void
  }

  export type DatePickerValueTextProps = Omit<HTMLArkProps<"span">, "children"> & {
    /** What shows while no date is picked. */
    placeholder?: string | undefined
    /** What goes between several dates. */
    separator?: string | undefined
    /** Renders each date instead of the text. */
    children?: Snippet<[DatePickerValueTextRenderProps]> | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { DatePicker } from "./date-picker-parts"
  import { useDatePickerStyles } from "./date-picker-styles"

  let {
    ref = $bindable(null),
    placeholder,
    separator = ", ",
    unstyled,
    class: className,
    children,
    ...props
  }: DatePickerValueTextProps = $props()
  const scope = DatePicker.useContext()!
  const styles = useDatePickerStyles()
</script>

{#if !children}
  <Ark
    as="span"
    bind:ref
    data-date-picker-value-text={scope.service.scope.id}
    {...props}
    data-slot="valueText"
    class={[!unstyled && styles().valueText, className]}
  >
    {scope.api.valueAsString.join(separator) || placeholder}
  </Ark>
{:else}
  {#each scope.api.value as value, index (index)}
    {@render children({
      value,
      index,
      valueAsString: scope.api.valueAsString[index] ?? "",
      remove: () => scope.api.setValue(scope.api.value.filter((_, other) => other !== index)),
    })}
  {:else}
    {placeholder}
  {/each}
{/if}
