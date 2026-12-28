<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerContentProps = ComponentProps<typeof DatePicker.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerContentProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
