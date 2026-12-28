<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerSwatchGroupProps = ComponentProps<typeof ColorPicker.SwatchGroup> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerSwatchGroupProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.SwatchGroup
  bind:ref
  {...props}
  data-slot="swatchGroup"
  class={[!unstyled && styles().swatchGroup, className]}
/>
