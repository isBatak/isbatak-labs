<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Pagination } from "./pagination-parts"

  export type PaginationEllipsisProps = ComponentProps<typeof Pagination.Ellipsis> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { usePaginationStyles } from "./pagination-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: PaginationEllipsisProps = $props()
  const styles = usePaginationStyles()
</script>

<Pagination.Ellipsis bind:ref {...props} data-slot="ellipsis" class={[!unstyled && styles().ellipsis, className]}>
  {#if children}{@render children()}{:else}<Icon name="dots" />{/if}
</Pagination.Ellipsis>
