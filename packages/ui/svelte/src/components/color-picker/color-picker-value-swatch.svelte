<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerValueSwatchProps = Omit<ComponentProps<typeof ColorPicker.Swatch>, "value"> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerValueSwatchProps = $props()
  const styles = useColorPickerStyles()
  const scope = ColorPicker.useContext()!
</script>

<ColorPicker.Swatch
  bind:ref
  {...props}
  value={scope.api.valueAsString}
  data-slot="swatch"
  class={[!unstyled && styles().swatch, className]}
/>
