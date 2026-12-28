<script module lang="ts">
  import type { Snippet } from "svelte"
  import type { UseGridVirtualizerReturn } from "./virtualizer-store.svelte"

  export interface GridVirtualizerContextProps {
    children: Snippet<[UseGridVirtualizerReturn]>
  }
</script>

<script lang="ts">
  import { useGridVirtualizerContext } from "./virtualizer-store.svelte"

  let { children }: GridVirtualizerContextProps = $props()
  const virtualizer = useGridVirtualizerContext()
</script>

{@render children(virtualizer())}
