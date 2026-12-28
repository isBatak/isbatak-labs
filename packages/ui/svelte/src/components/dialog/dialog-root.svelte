<script module lang="ts">
  import { dialog, type DialogVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Dialog } from "./dialog-parts"

  export type DialogRootProps = ComponentProps<typeof Dialog.Root> & DialogVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideDialogStyles } from "./dialog-styles"

  let {
    open = $bindable(),
    triggerValue = $bindable(),
    lazyMount = true,
    unmountOnExit = true,
    ...props
  }: DialogRootProps = $props()
  const [variantProps, localProps] = $derived(dialog.splitVariantProps(props))
  const styles = $derived(dialog(variantProps))
  provideDialogStyles(() => styles)
</script>

<Dialog.Root bind:open bind:triggerValue {lazyMount} {unmountOnExit} {...localProps} {...attachments(props)} />
