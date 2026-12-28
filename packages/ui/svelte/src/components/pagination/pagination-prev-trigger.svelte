<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Pagination } from "./pagination-parts"

  export type PaginationPrevTriggerProps = ComponentProps<typeof Pagination.PreviousTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { usePaginationStyles } from "./pagination-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: PaginationPrevTriggerProps = $props()
  const styles = usePaginationStyles()
</script>

<Pagination.PreviousTrigger
  bind:ref
  {...props}
  data-slot="prevTrigger"
  class={[!unstyled && styles().prevTrigger, className]}
>
  {#if children}{@render children()}{:else}<Icon name="chevron-left" />{/if}
</Pagination.PreviousTrigger>
