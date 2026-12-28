<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Marquee } from "./marquee-parts"

  export type MarqueeContentProps = Omit<ComponentProps<typeof Marquee.Content>, "index"> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMarqueeStyles } from "./marquee-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MarqueeContentProps = $props()
  const styles = useMarqueeStyles()
  const marquee = Marquee.useContext()!
</script>

{#each { length: marquee.api.contentCount } as _, index (index)}
  {#if index === 0}
    <Marquee.Content
      bind:ref
      {...props}
      {index}
      data-slot="content"
      class={[!unstyled && styles().content, className]}
    />
  {:else}
    <Marquee.Content {...props} {index} data-slot="content" class={[!unstyled && styles().content, className]} />
  {/if}
{/each}
