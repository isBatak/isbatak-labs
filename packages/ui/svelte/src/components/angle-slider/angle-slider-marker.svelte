<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"

  export type AngleSliderMarkerProps = ComponentProps<typeof AngleSlider.Marker> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useAngleSliderStyles } from "./angle-slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AngleSliderMarkerProps = $props()
  const styles = useAngleSliderStyles()
</script>

<AngleSlider.Marker bind:ref {...props} data-slot="marker" class={[!unstyled && styles().marker, className]} />
