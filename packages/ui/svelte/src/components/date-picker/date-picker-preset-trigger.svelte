<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerPresetTriggerProps = ComponentProps<typeof DatePicker.PresetTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerPresetTriggerProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.PresetTrigger
  bind:ref
  {...props}
  data-slot="presetTrigger"
  class={[!unstyled && styles().presetTrigger, className]}
/>
