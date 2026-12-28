<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Dialog } from "./dialog-parts"

  export type DialogTriggerProps = ComponentProps<typeof Dialog.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDialogStyles } from "./dialog-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DialogTriggerProps = $props()
  const styles = useDialogStyles()
</script>

<Dialog.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
