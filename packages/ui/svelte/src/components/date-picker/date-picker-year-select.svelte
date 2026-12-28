<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerYearSelectProps = ComponentProps<typeof DatePicker.YearSelect> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerYearSelectProps = $props()
  const styles = useDatePickerStyles()
  const scope = DatePicker.useContext()!
</script>

<DatePicker.YearSelect bind:ref {...props} data-slot="yearSelect" class={[!unstyled && styles().yearSelect, className]}>
  {#each scope.api.getYears() as { value, label } (value)}
    <option {value}>{label}</option>
  {/each}
</DatePicker.YearSelect>
