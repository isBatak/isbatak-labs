<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListContentProps = ComponentProps<typeof GridList.Content> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridListContentProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
