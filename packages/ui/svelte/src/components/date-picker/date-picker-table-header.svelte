<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableHeaderProps = ComponentProps<typeof DatePicker.TableHeader> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerTableHeaderProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.TableHeader
  bind:ref
  {...props}
  data-slot="tableHeader"
  class={[!unstyled && styles().tableHeader, className]}
/>
