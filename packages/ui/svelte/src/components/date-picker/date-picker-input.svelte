<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerInputProps = ComponentProps<typeof DatePicker.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerInputProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
