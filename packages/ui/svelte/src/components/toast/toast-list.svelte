<script lang="ts">
  import type { Snippet } from "svelte"
  import ToastActor from "./toast-actor.svelte"
  import { ToastGroup, type ToastOptions } from "./toast-parts"

  let { children }: { children: Snippet<[ToastOptions]> } = $props()
  const scope = ToastGroup.useContext()!
</script>

{#each scope.api.getToasts() as toast, index (toast.id)}
  <ToastActor toast={{ ...toast, parent: scope.service, index }}>{@render children(toast)}</ToastActor>
{/each}
