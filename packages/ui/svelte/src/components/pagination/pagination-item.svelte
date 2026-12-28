<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Pagination } from "./pagination-parts"

  export type PaginationItemProps = ComponentProps<typeof Pagination.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePaginationStyles } from "./pagination-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PaginationItemProps = $props()
  const styles = usePaginationStyles()
</script>

<Pagination.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
