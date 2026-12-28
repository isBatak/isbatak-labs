<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"

  export type AngleSliderControlProps = ComponentProps<typeof AngleSlider.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useAngleSliderStyles } from "./angle-slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AngleSliderControlProps = $props()
  const styles = useAngleSliderStyles()
</script>

<AngleSlider.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
