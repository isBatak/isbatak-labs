<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Clipboard } from "./clipboard-parts"

  export type ClipboardLabelProps = ComponentProps<typeof Clipboard.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useClipboardStyles } from "./clipboard-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ClipboardLabelProps = $props()
  const styles = useClipboardStyles()
</script>

<Clipboard.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
