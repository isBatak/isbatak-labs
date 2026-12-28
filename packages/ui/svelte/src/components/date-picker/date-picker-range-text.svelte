<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerRangeTextProps = ComponentProps<typeof DatePicker.RangeText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerRangeTextProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.RangeText bind:ref {...props} data-slot="rangeText" class={[!unstyled && styles().rangeText, className]} />
