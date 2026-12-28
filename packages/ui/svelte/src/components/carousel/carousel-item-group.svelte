<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselItemGroupProps = ComponentProps<typeof Carousel.Viewport> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselItemGroupProps = $props()
  const styles = useCarouselStyles()
</script>

<Carousel.Viewport bind:ref {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
