<script module lang="ts">
  import type { DialogRootProps } from "../dialog/dialog-root.svelte"

  export type CommandDialogProps = DialogRootProps
</script>

<script lang="ts">
  import DialogRoot from "../dialog/dialog-root.svelte"
  import { getCommandProvider } from "./command-context"
  import CommandDialogCloseProvider from "./command-dialog-close-provider.svelte"

  let {
    open = $bindable(),
    triggerValue = $bindable(),
    ids,
    modal,
    dismissable,
    onExitComplete,
    children,
    ...props
  }: CommandDialogProps = $props()
  const provider = getCommandProvider()
</script>

<DialogRoot
  placement="top"
  bind:open
  bind:triggerValue
  {...props}
  ids={provider ? { title: provider.labelId, ...ids } : ids}
  {modal}
  dismissable={(details) => {
    const escape = details.reason === "escape-key"
    const allowed =
      typeof dismissable === "function" ? dismissable(details) : (dismissable ?? (modal !== false || escape))
    return allowed && !(escape && provider?.value.popPage())
  }}
  onExitComplete={() => {
    onExitComplete?.()
    provider?.value.reset()
  }}
>
  <CommandDialogCloseProvider>{@render children?.()}</CommandDialogCloseProvider>
</DialogRoot>
