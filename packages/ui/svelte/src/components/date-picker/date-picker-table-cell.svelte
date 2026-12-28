<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableCellProps = ComponentProps<typeof DatePicker.TableCell> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerTableCellProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.TableCell bind:ref {...props} data-slot="tableCell" class={[!unstyled && styles().tableCell, className]} />
