<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerControlProps = ComponentProps<typeof DatePicker.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerControlProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
