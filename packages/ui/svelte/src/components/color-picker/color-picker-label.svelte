<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerLabelProps = ComponentProps<typeof ColorPicker.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerLabelProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
