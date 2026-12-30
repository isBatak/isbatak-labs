<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListItemCheckboxProps = ComponentProps<typeof GridList.ItemCheckbox> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import GridListItemIndicator from "./grid-list-item-indicator.svelte"
  import { useGridListStyles } from "./grid-list-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: GridListItemCheckboxProps = $props()
  const styles = useGridListStyles()
  const scope = GridList.useContext()!
</script>

{#if scope.api.hasCheckbox}
  <GridList.ItemCheckbox bind:ref {...props} data-slot="itemCheckbox" class={[!unstyled && styles().itemCheckbox, className]}>{#if children}{@render children()}{:else}<GridListItemIndicator />{/if}</GridList.ItemCheckbox>
{/if}
