<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerTableProps = Omit<ComponentProps<typeof DatePicker.Table>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDatePickerStyles } from "./date-picker-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: DatePickerTableProps = $props()
  const styles = useDatePickerStyles()
</script>

<DatePicker.Table bind:ref {id} {...props} data-slot="table" class={[!unstyled && styles().table, className]} />
