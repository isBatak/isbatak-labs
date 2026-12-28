<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselIndicatorProps = ComponentProps<typeof Carousel.Indicator> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselIndicatorProps = $props()
  const styles = useCarouselStyles()
</script>

<Carousel.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
