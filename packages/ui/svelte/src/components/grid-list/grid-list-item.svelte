<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListItemProps = ComponentProps<typeof GridList.Item> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridListItemProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
