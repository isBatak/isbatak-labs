<script module lang="ts">
  import type { Snippet } from "svelte"
  import type { UseListVirtualizerReturn } from "./virtualizer-store.svelte"

  export interface ListVirtualizerContextProps {
    children: Snippet<[UseListVirtualizerReturn]>
  }
</script>

<script lang="ts">
  import { useListVirtualizerContext } from "./virtualizer-store.svelte"

  let { children }: ListVirtualizerContextProps = $props()
  const virtualizer = useListVirtualizerContext()
</script>

{@render children(virtualizer())}
