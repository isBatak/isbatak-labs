<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerChannelSliderValueTextProps = ComponentProps<typeof ColorPicker.ChannelSliderValueText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { useColorPickerStyles } from "./color-picker-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    ...props
  }: ColorPickerChannelSliderValueTextProps = $props()
  const styles = useColorPickerStyles()
  const scope = ColorPicker.useContext()!
  const slider = ColorPicker.useChannelSliderContext()
  const locale = useLocaleContext()
</script>

<ColorPicker.ChannelSliderValueText
  bind:ref
  {...props}
  data-slot="channelSliderValueText"
  class={[!unstyled && styles().channelSliderValueText, className]}
>
  {#if children}{@render children()}{:else}{scope.api.getChannelValueText(slider.current.channel, locale.locale)}{/if}
</ColorPicker.ChannelSliderValueText>
