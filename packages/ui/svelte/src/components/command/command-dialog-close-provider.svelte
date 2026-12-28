<script lang="ts">
  import type { Snippet } from "svelte"
  import { Dialog } from "../dialog/dialog-parts"

  import { setCommandClose } from "./command-context"

  let { children }: { children?: Snippet | undefined } = $props()
  const dialog = Dialog.useContext()!
  setCommandClose(() => dialog.api.setOpen(false))
</script>

{@render children?.()}
