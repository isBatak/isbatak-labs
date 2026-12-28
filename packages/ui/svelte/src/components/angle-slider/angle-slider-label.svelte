<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"

  export type AngleSliderLabelProps = ComponentProps<typeof AngleSlider.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useAngleSliderStyles } from "./angle-slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AngleSliderLabelProps = $props()
  const styles = useAngleSliderStyles()
</script>

<AngleSlider.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
