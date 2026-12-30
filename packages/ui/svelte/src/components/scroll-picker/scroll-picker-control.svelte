<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerControlProps = ComponentProps<typeof ScrollPicker.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useScrollPickerStyles } from "./scroll-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollPickerControlProps = $props()
  const styles = useScrollPickerStyles()
</script>

<ScrollPicker.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
