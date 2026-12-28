<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselControlProps = ComponentProps<typeof Carousel.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselControlProps = $props()
  const styles = useCarouselStyles()
</script>

<Carousel.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
