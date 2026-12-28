<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerChannelInputProps = ComponentProps<typeof ColorPicker.ChannelInput> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerChannelInputProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.ChannelInput
  bind:ref
  {...props}
  data-slot="channelInput"
  class={[!unstyled && styles().channelInput, className]}
/>
