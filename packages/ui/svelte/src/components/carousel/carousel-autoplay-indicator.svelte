<script module lang="ts">
  import type { Snippet } from "svelte"
  import { Ark, type HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type CarouselAutoplayIndicatorProps = HTMLArkProps<"span"> & {
    /** Shows while autoplay is paused. */
    fallback?: Snippet | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Carousel } from "./carousel-parts"
  import { useCarouselStyles } from "./carousel-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    fallback,
    ...props
  }: CarouselAutoplayIndicatorProps = $props()
  const styles = useCarouselStyles()
  const carousel = Carousel.useContext()!
</script>

<Ark
  as="span"
  bind:ref
  {...props}
  data-slot="autoplayIndicator"
  class={[!unstyled && styles().autoplayIndicator, className]}
>
  {#if carousel.api.isPlaying}{@render children?.()}{:else}{@render fallback?.()}{/if}
</Ark>
