<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollArea } from "./scroll-area-parts"

  export type ScrollAreaThumbProps = ComponentProps<typeof ScrollArea.Thumb> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useScrollAreaStyles } from "./scroll-area-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollAreaThumbProps = $props()
  const styles = useScrollAreaStyles()
</script>

<ScrollArea.Thumb bind:ref {...props} data-slot="thumb" class={[!unstyled && styles().thumb, className]} />
