<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselIndicatorGroupProps = ComponentProps<typeof Carousel.IndicatorGroup> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselIndicatorGroupProps = $props()
  const styles = useCarouselStyles()
</script>

<Carousel.IndicatorGroup
  bind:ref
  {...props}
  data-slot="indicatorGroup"
  class={[!unstyled && styles().indicatorGroup, className]}
/>
