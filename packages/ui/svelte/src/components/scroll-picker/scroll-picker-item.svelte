<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerItemProps = ComponentProps<typeof ScrollPicker.Item> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useScrollPickerStyles } from "./scroll-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollPickerItemProps = $props()
  const styles = useScrollPickerStyles()
</script>

<ScrollPicker.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
