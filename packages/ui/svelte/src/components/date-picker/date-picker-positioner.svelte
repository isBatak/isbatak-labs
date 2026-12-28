<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerPositionerProps = ComponentProps<typeof DatePicker.Positioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerPositionerProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.Positioner
  bind:ref
  {...props}
  data-slot="positioner"
  class={[!unstyled && styles().positioner, className]}
/>
