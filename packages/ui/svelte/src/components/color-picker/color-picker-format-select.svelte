<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerFormatSelectProps = ComponentProps<typeof ColorPicker.FormatSelect> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerFormatSelectProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.FormatSelect
  bind:ref
  {...props}
  data-slot="formatSelect"
  class={[!unstyled && styles().formatSelect, className]}
>
  <option value="rgba">rgba</option>
  <option value="hsla">hsla</option>
  <option value="hsba">hsba</option>
</ColorPicker.FormatSelect>
