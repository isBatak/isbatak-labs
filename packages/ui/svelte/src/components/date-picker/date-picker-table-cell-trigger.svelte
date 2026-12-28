<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableCellTriggerProps = ComponentProps<typeof DatePicker.TableCellTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerTableCellTriggerProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.TableCellTrigger
  bind:ref
  {...props}
  data-slot="tableCellTrigger"
  class={[!unstyled && styles().tableCellTrigger, className]}
/>
