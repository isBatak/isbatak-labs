<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import type { VirtualColumn } from "@zag-js/virtualizer"

  export type GridVirtualizerCellProps = HTMLArkProps<"div"> & {
    column: VirtualColumn
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { useGridVirtualizerContext, useGridVirtualizerRowContext } from "./virtualizer-store.svelte"
  import { useVirtualizerStyles } from "./virtualizer-styles"

  let { ref = $bindable(null), column, unstyled, class: className, ...props }: GridVirtualizerCellProps = $props()
  const styles = useVirtualizerStyles()
  const virtualizer = useGridVirtualizerContext()
  const row = useGridVirtualizerRowContext()
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(virtualizer().getCellProps(row(), column), props)}
  data-slot="cell"
  class={[!unstyled && styles().cell, className]}
/>
