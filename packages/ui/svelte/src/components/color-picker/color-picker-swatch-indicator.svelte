<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerSwatchIndicatorProps = ComponentProps<typeof ColorPicker.SwatchIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useColorPickerStyles } from "./color-picker-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    ...props
  }: ColorPickerSwatchIndicatorProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.SwatchIndicator
  bind:ref
  {...props}
  data-slot="swatchIndicator"
  class={[!unstyled && styles().swatchIndicator, className]}
>
  {#if children}{@render children()}{:else}<Icon name="check" />{/if}
</ColorPicker.SwatchIndicator>
