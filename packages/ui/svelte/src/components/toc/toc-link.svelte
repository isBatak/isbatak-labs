<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toc } from "./toc-parts"

  export type TocLinkProps = ComponentProps<typeof Toc.Link> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTocStyles } from "./toc-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TocLinkProps = $props()
  const styles = useTocStyles()
</script>

<Toc.Link bind:ref {...props} data-slot="link" class={[!unstyled && styles().link, className]} />
