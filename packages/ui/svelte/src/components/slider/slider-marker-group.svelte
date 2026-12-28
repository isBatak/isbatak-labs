<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderMarkerGroupProps = ComponentProps<typeof Slider.MarkerGroup> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderMarkerGroupProps = $props()
  const styles = useSliderStyles()
</script>

<Slider.MarkerGroup
  bind:ref
  {...props}
  data-slot="markerGroup"
  class={[!unstyled && styles().markerGroup, className]}
/>
