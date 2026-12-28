<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerPositionerProps = ComponentProps<typeof ColorPicker.Positioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerPositionerProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.Positioner
  bind:ref
  {...props}
  data-slot="positioner"
  class={[!unstyled && styles().positioner, className]}
/>
