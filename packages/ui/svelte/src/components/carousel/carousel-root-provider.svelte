<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"
  import { carousel, type CarouselVariantProps } from "@isbatak/panda-ds/recipes"

  export type CarouselRootProviderProps = ComponentProps<typeof Carousel.RootProvider> &
    CarouselVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideCarouselStyles } from "./carousel-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CarouselRootProviderProps = $props()
  const [variantProps, localProps] = $derived(carousel.splitVariantProps(props))
  const styles = $derived(carousel(variantProps))
  provideCarouselStyles(() => styles)
</script>

<Carousel.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
