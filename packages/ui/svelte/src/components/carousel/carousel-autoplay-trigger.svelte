<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselAutoplayTriggerProps = ComponentProps<typeof Carousel.AutoplayTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselAutoplayTriggerProps = $props()
  const styles = useCarouselStyles()
</script>

<Carousel.AutoplayTrigger
  bind:ref
  {...props}
  data-slot="autoplayTrigger"
  class={[!unstyled && styles().autoplayTrigger, className]}
/>
