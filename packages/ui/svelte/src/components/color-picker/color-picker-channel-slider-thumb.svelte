<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerChannelSliderThumbProps = ComponentProps<typeof ColorPicker.ChannelSliderThumb> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerChannelSliderThumbProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.ChannelSliderThumb
  bind:ref
  {...props}
  data-slot="channelSliderThumb"
  class={[!unstyled && styles().channelSliderThumb, className]}
/>
