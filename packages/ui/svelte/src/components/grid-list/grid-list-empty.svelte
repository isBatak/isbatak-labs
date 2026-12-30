<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListEmptyProps = ComponentProps<typeof GridList.Empty> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridListEmptyProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.Empty bind:ref {...props} data-slot="empty" class={[!unstyled && styles().empty, className]} />
