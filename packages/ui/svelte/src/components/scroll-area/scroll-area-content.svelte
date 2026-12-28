<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollArea } from "./scroll-area-parts"

  export type ScrollAreaContentProps = ComponentProps<typeof ScrollArea.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useScrollAreaStyles } from "./scroll-area-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollAreaContentProps = $props()
  const styles = useScrollAreaStyles()
</script>

<ScrollArea.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
