<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListItemIndicatorProps = ComponentProps<typeof GridList.ItemIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: GridListItemIndicatorProps = $props()
  const styles = useGridListStyles()
</script>

<GridList.ItemIndicator bind:ref {...props} data-slot="itemIndicator" class={[!unstyled && styles().itemIndicator, className]}>{#if children}{@render children()}{:else}<Icon name="check" />{/if}</GridList.ItemIndicator>
