<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerEyeDropperTriggerProps = ComponentProps<typeof ColorPicker.EyeDropperTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerEyeDropperTriggerProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.EyeDropperTrigger
  bind:ref
  {...props}
  data-slot="eyeDropperTrigger"
  class={[!unstyled && styles().eyeDropperTrigger, className]}
/>
