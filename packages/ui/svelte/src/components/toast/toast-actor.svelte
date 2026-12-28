<script lang="ts">
  import type * as machine from "@zag-js/toast"
  import type { Snippet } from "svelte"
  import { provideToast, Toast } from "./toast-parts"

  let { toast, children }: { toast: machine.Props; children: Snippet } = $props()
  provideToast(Toast.useMachine(() => toast as machine.Props & { id: string }))
</script>

{@render children()}
