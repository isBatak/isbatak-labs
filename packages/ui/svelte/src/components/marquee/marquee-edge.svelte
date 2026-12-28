<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Marquee } from "./marquee-parts"

  export type MarqueeEdgeProps = ComponentProps<typeof Marquee.Edge> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMarqueeStyles } from "./marquee-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MarqueeEdgeProps = $props()
  const styles = useMarqueeStyles()
</script>

<Marquee.Edge bind:ref {...props} data-slot="edge" class={[!unstyled && styles().edge, className]} />
