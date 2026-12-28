<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableBodyProps = ComponentProps<typeof DatePicker.TableBody> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerTableBodyProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.TableBody bind:ref {...props} data-slot="tableBody" class={[!unstyled && styles().tableBody, className]} />
