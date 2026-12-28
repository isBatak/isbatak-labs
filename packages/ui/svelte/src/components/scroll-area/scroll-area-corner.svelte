<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollArea } from "./scroll-area-parts"

  export type ScrollAreaCornerProps = ComponentProps<typeof ScrollArea.Corner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useScrollAreaStyles } from "./scroll-area-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollAreaCornerProps = $props()
  const styles = useScrollAreaStyles()
</script>

<ScrollArea.Corner bind:ref {...props} data-slot="corner" class={[!unstyled && styles().corner, className]} />
