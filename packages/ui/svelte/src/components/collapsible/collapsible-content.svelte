<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Collapsible } from "./collapsible-parts"

  export type CollapsibleContentProps = ComponentProps<typeof Collapsible.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCollapsibleStyles } from "./collapsible-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CollapsibleContentProps = $props()
  const styles = useCollapsibleStyles()
</script>

<Collapsible.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
