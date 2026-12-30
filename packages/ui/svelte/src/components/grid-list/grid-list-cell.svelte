<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListCellProps = ComponentProps<typeof GridList.Cell> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridListCellProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.Cell bind:ref {...props} data-slot="cell" class={[!unstyled && styles().cell, className]} />
