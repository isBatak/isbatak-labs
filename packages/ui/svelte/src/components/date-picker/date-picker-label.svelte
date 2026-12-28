<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerLabelProps = ComponentProps<typeof DatePicker.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerLabelProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
