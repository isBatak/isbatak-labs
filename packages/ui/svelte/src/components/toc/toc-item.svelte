<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toc } from "./toc-parts"

  export type TocItemProps = ComponentProps<typeof Toc.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTocStyles } from "./toc-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TocItemProps = $props()
  const styles = useTocStyles()
</script>

<Toc.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
