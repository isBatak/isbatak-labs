<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Marquee } from "./marquee-parts"

  export type MarqueeItemProps = ComponentProps<typeof Marquee.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMarqueeStyles } from "./marquee-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MarqueeItemProps = $props()
  const styles = useMarqueeStyles()
</script>

<Marquee.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
