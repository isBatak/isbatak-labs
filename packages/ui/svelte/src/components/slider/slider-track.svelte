<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderTrackProps = ComponentProps<typeof Slider.Track> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderTrackProps = $props()
  const styles = useSliderStyles()
</script>

<Slider.Track bind:ref {...props} data-slot="track" class={[!unstyled && styles().track, className]} />
