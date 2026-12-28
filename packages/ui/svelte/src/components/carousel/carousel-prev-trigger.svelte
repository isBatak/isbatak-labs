<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Carousel } from "./carousel-parts"

  export type CarouselPrevTriggerProps = ComponentProps<typeof Carousel.PreviousTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { IconButton } from "../button"
  import { Icon } from "../icon"
  import { useCarouselStyles } from "./carousel-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    asChild,
    ...props
  }: CarouselPrevTriggerProps = $props()
  const styles = useCarouselStyles()
</script>

{#snippet iconButton(triggerProps: () => Record<string, unknown>)}
  <IconButton {...triggerProps()} variant="ghost" size="xs">
    <Icon name="chevron-left" />
  </IconButton>
{/snippet}

<Carousel.PreviousTrigger
  bind:ref
  {...props}
  {...asChild ? { asChild } : children ? {} : { asChild: iconButton }}
  data-slot="prevTrigger"
  class={[!unstyled && styles().prevTrigger, className]}
>
  {@render children?.()}
</Carousel.PreviousTrigger>
