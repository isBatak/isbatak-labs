<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerIndicatorProps = ComponentProps<typeof ScrollPicker.Indicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useScrollPickerStyles } from "./scroll-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollPickerIndicatorProps = $props()
  const styles = useScrollPickerStyles()
</script>

<ScrollPicker.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
