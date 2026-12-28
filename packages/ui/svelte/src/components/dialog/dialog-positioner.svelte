<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Dialog } from "./dialog-parts"

  export type DialogPositionerProps = ComponentProps<typeof Dialog.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDialogStyles } from "./dialog-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DialogPositionerProps = $props()
  const styles = useDialogStyles()
</script>

<Dialog.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
