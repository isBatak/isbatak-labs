<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListItemTextProps = ComponentProps<typeof GridList.ItemText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridListItemTextProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
