<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerMonthSelectProps = ComponentProps<typeof DatePicker.MonthSelect> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerMonthSelectProps = $props()
  const styles = useDatePickerStyles()
  const scope = DatePicker.useContext()!
</script>

<DatePicker.MonthSelect
  bind:ref
  {...props}
  data-slot="monthSelect"
  class={[!unstyled && styles().monthSelect, className]}
>
  {#each scope.api.getMonths() as { value, label } (value)}
    <option {value}>{label}</option>
  {/each}
</DatePicker.MonthSelect>
