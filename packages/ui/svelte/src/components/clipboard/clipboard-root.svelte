<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Clipboard } from "./clipboard-parts"
  import { type ClipboardVariantProps, clipboard } from "@isbatak/panda-ds/recipes"

  export type ClipboardRootProps = ComponentProps<typeof Clipboard.Root> &
    ClipboardVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideClipboardStyles } from "./clipboard-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ClipboardRootProps = $props()
  const [variantProps, localProps] = $derived(clipboard.splitVariantProps(props))
  const styles = $derived(clipboard(variantProps))
  provideClipboardStyles(() => styles)
</script>

<Clipboard.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
