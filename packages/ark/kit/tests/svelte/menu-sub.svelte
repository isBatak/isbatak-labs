<script lang="ts">
  import type { Snippet } from "svelte"
  import { useSubmenu } from "../../src/svelte"

  let { Menu, id, children }: { Menu: any; id: string; children?: Snippet } = $props()
  // svelte-ignore state_referenced_locally
  const parts = Menu
  const menu = parts.useMachine(() => ({ id }))
  const patches = useSubmenu(parts.useContext(), menu)
</script>

<parts.RootProvider value={menu} parts={patches}>{@render children?.()}</parts.RootProvider>
