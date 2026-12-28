<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"

  export type AngleSliderMarkerGroupProps = ComponentProps<typeof AngleSlider.MarkerGroup> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAngleSliderStyles } from "./angle-slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AngleSliderMarkerGroupProps = $props()
  const styles = useAngleSliderStyles()
</script>

<AngleSlider.MarkerGroup
  bind:ref
  {...props}
  data-slot="markerGroup"
  class={[!unstyled && styles().markerGroup, className]}
/>
