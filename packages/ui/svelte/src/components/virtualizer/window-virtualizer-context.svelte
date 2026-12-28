<script module lang="ts">
  import type { Snippet } from "svelte"
  import type { UseWindowVirtualizerReturn } from "./virtualizer-store.svelte"

  export interface WindowVirtualizerContextProps {
    children: Snippet<[UseWindowVirtualizerReturn]>
  }
</script>

<script lang="ts">
  import { useWindowVirtualizerContext } from "./virtualizer-store.svelte"

  let { children }: WindowVirtualizerContextProps = $props()
  const virtualizer = useWindowVirtualizerContext()
</script>

{@render children(virtualizer())}
