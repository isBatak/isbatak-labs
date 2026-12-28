<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselProgressTextProps = ComponentProps<typeof Carousel.ProgressText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useCarouselStyles } from "./carousel-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: CarouselProgressTextProps = $props()
  const styles = useCarouselStyles()
  const carousel = Carousel.useContext()!
</script>

<Carousel.ProgressText
  bind:ref
  {...props}
  data-slot="progressText"
  class={[!unstyled && styles().progressText, className]}
>
  {#if children}{@render children()}{:else}{carousel.api.page + 1} / {carousel.api.pageSnapPoints.length}{/if}
</Carousel.ProgressText>
