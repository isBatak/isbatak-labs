<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableHeadProps = ComponentProps<typeof DatePicker.TableHead> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerTableHeadProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.TableHead bind:ref {...props} data-slot="tableHead" class={[!unstyled && styles().tableHead, className]} />
