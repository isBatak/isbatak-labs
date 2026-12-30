<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListLabelProps = ComponentProps<typeof GridList.Label> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridListLabelProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
