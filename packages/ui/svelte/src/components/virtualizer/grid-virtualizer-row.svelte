<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import type { VirtualRow } from "@zag-js/virtualizer"

  export type GridVirtualizerRowProps = HTMLArkProps<"div"> & {
    row: VirtualRow
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { provideGridVirtualizerRow, useGridVirtualizerContext } from "./virtualizer-store.svelte"
  import { useVirtualizerStyles } from "./virtualizer-styles"

  let { ref = $bindable(null), row, unstyled, class: className, ...props }: GridVirtualizerRowProps = $props()
  const styles = useVirtualizerStyles()
  const virtualizer = useGridVirtualizerContext()
  provideGridVirtualizerRow(() => row)
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(virtualizer().getRowProps(row), props)}
  data-slot="row"
  class={[!unstyled && styles().row, className]}
/>
