<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerViewTriggerProps = ComponentProps<typeof DatePicker.ViewTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerViewTriggerProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.ViewTrigger
  bind:ref
  {...props}
  data-slot="viewTrigger"
  class={[!unstyled && styles().viewTrigger, className]}
/>
