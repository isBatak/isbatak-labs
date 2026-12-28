<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"

  export type AngleSliderThumbProps = ComponentProps<typeof AngleSlider.Thumb> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useAngleSliderStyles } from "./angle-slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AngleSliderThumbProps = $props()
  const styles = useAngleSliderStyles()
</script>

<AngleSlider.Thumb bind:ref {...props} data-slot="thumb" class={[!unstyled && styles().thumb, className]} />
