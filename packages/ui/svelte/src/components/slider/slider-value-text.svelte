<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderValueTextProps = ComponentProps<typeof Slider.ValueText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: SliderValueTextProps = $props()
  const styles = useSliderStyles()
  const slider = Slider.useContext()!
</script>

<Slider.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{slider.api.value.join(", ")}{/if}
</Slider.ValueText>
