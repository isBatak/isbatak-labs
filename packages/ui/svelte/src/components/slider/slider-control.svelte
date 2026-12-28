<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderControlProps = ComponentProps<typeof Slider.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderControlProps = $props()
  const styles = useSliderStyles()
</script>

<Slider.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
