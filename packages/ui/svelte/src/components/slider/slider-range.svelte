<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderRangeProps = ComponentProps<typeof Slider.Range> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderRangeProps = $props()
  const styles = useSliderStyles()
</script>

<Slider.Range bind:ref {...props} data-slot="range" class={[!unstyled && styles().range, className]} />
