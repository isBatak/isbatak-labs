<script lang="ts">
  import type { Snippet } from "svelte"

  let { useScope, children }: { useScope: () => unknown; children: Snippet<[any]> } = $props()
  // svelte-ignore state_referenced_locally
  const scope = useScope()
</script>

{@render children(scope)}
