<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerChannelSliderTrackProps = ComponentProps<typeof ColorPicker.ChannelSliderTrack> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerChannelSliderTrackProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.ChannelSliderTrack
  bind:ref
  {...props}
  data-slot="channelSliderTrack"
  class={[!unstyled && styles().channelSliderTrack, className]}
/>
