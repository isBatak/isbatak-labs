<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerAreaBackgroundProps = ComponentProps<typeof ColorPicker.AreaBackground> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerAreaBackgroundProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.AreaBackground
  bind:ref
  {...props}
  data-slot="areaBackground"
  class={[!unstyled && styles().areaBackground, className]}
/>
