<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollArea } from "./scroll-area-parts"

  export type ScrollAreaViewportProps = ComponentProps<typeof ScrollArea.Viewport> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useScrollAreaStyles } from "./scroll-area-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollAreaViewportProps = $props()
  const styles = useScrollAreaStyles()
</script>

<ScrollArea.Viewport bind:ref {...props} data-slot="viewport" class={[!unstyled && styles().viewport, className]} />
