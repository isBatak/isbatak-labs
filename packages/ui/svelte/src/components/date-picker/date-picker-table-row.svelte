<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableRowProps = ComponentProps<typeof DatePicker.TableRow> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerTableRowProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.TableRow bind:ref {...props} data-slot="tableRow" class={[!unstyled && styles().tableRow, className]} />
