<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerLabelProps = ComponentProps<typeof ScrollPicker.Label> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useScrollPickerStyles } from "./scroll-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollPickerLabelProps = $props()
  const styles = useScrollPickerStyles()
</script>

<ScrollPicker.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
