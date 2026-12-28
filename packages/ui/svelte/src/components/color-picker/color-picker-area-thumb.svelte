<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerAreaThumbProps = ComponentProps<typeof ColorPicker.AreaThumb> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerAreaThumbProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.AreaThumb bind:ref {...props} data-slot="areaThumb" class={[!unstyled && styles().areaThumb, className]} />
