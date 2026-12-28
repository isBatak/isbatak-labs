<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerChannelSliderLabelProps = ComponentProps<typeof ColorPicker.ChannelSliderLabel> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerChannelSliderLabelProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.ChannelSliderLabel
  bind:ref
  {...props}
  data-slot="channelSliderLabel"
  class={[!unstyled && styles().channelSliderLabel, className]}
/>
