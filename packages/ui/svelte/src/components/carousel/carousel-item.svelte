<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselItemProps = ComponentProps<typeof Carousel.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselItemProps = $props()
  const styles = useCarouselStyles()
</script>

<Carousel.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
