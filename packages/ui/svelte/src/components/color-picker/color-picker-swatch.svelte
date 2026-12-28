<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerSwatchProps = ComponentProps<typeof ColorPicker.Swatch> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerSwatchProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.Swatch bind:ref {...props} data-slot="swatch" class={[!unstyled && styles().swatch, className]} />
