<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerViewControlProps = ComponentProps<typeof DatePicker.ViewControl> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerViewControlProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.ViewControl
  bind:ref
  {...props}
  data-slot="viewControl"
  class={[!unstyled && styles().viewControl, className]}
/>
