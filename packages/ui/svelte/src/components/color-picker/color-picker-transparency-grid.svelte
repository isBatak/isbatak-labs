<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerTransparencyGridProps = ComponentProps<typeof ColorPicker.TransparencyGrid> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerTransparencyGridProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.TransparencyGrid
  bind:ref
  {...props}
  data-slot="transparencyGrid"
  class={[!unstyled && styles().transparencyGrid, className]}
/>
