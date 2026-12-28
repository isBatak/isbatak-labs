<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderDraggingIndicatorProps = ComponentProps<typeof Slider.DraggingIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: SliderDraggingIndicatorProps = $props()
  const styles = useSliderStyles()
  const thumb = Slider.useThumbContext()
</script>

<Slider.DraggingIndicator
  bind:ref
  {...props}
  data-slot="draggingIndicator"
  class={[!unstyled && styles().draggingIndicator, className]}
>
  {#if children}{@render children()}{:else}{thumb.current.value}{/if}
</Slider.DraggingIndicator>
