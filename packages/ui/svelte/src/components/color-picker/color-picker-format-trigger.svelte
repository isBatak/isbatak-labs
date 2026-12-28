<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerFormatTriggerProps = ComponentProps<typeof ColorPicker.FormatTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerFormatTriggerProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.FormatTrigger
  bind:ref
  {...props}
  data-slot="formatTrigger"
  class={[!unstyled && styles().formatTrigger, className]}
/>
