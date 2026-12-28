<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerViewProps = ComponentProps<typeof DatePicker.View> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerViewProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.View bind:ref {...props} data-slot="view" class={[!unstyled && styles().view, className]} />
