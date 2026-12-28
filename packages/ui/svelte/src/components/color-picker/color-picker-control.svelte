<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerControlProps = ComponentProps<typeof ColorPicker.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerControlProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
