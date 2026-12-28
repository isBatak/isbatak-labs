<script module lang="ts">
  import { dialog, type DialogVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Dialog } from "./dialog-parts"

  export type DialogRootProviderProps = ComponentProps<typeof Dialog.RootProvider> & DialogVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideDialogStyles } from "./dialog-styles"

  let { lazyMount = true, unmountOnExit = true, ...props }: DialogRootProviderProps = $props()
  const [variantProps, localProps] = $derived(dialog.splitVariantProps(props))
  const styles = $derived(dialog(variantProps))
  provideDialogStyles(() => styles)
</script>

<Dialog.RootProvider {lazyMount} {unmountOnExit} {...localProps} {...attachments(props)} />
