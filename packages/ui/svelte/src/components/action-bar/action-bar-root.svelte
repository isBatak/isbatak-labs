<script module lang="ts">
  import { actionBar, type ActionBarVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Popover } from "../popover/popover-parts"

  export type ActionBarRootProps = ComponentProps<typeof Popover.Root> & ActionBarVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideActionBarStyles } from "./action-bar-styles"

  let { open = $bindable(),
    lazyMount = true,
    unmountOnExit = true,
    modal = false,
    initialFocusEl = false,
    dismissable = ({ reason }) => reason === "escape-key",
    ...props
  }: ActionBarRootProps = $props()
  const [variantProps, localProps] = $derived(actionBar.splitVariantProps(props))
  const styles = $derived(actionBar(variantProps))
  provideActionBarStyles(() => styles)
</script>

<Popover.Root bind:open
  {lazyMount}
  {unmountOnExit}
  {modal}
  {initialFocusEl}
  {dismissable}
  {...localProps}
  {...attachments(props)}
/>
