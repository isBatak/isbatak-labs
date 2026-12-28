<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Pagination } from "./pagination-parts"

  export type PaginationFirstTriggerProps = ComponentProps<typeof Pagination.FirstTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { usePaginationStyles } from "./pagination-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: PaginationFirstTriggerProps = $props()
  const styles = usePaginationStyles()
</script>

<Pagination.FirstTrigger
  bind:ref
  {...props}
  data-slot="firstTrigger"
  class={[!unstyled && styles().firstTrigger, className]}
>
  {#if children}{@render children()}{:else}<Icon name="chevrons-left" />{/if}
</Pagination.FirstTrigger>
