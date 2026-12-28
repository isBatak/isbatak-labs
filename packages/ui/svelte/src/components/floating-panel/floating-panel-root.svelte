<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"
  import { floatingPanel, type FloatingPanelVariantProps } from "@isbatak/panda-ds/recipes"

  export type FloatingPanelRootProps = ComponentProps<typeof FloatingPanel.Root> & FloatingPanelVariantProps
</script>

<script lang="ts">
  import { provideFloatingPanelStyles } from "./floating-panel-styles"
  import { attachments } from "../../utils/attachments"

  let { open = $bindable(), position = $bindable(), size = $bindable(), ...props }: FloatingPanelRootProps = $props()
  const [variantProps, localProps] = $derived(floatingPanel.splitVariantProps(props))
  const styles = $derived(floatingPanel(variantProps))
  provideFloatingPanelStyles(() => styles)
</script>

<FloatingPanel.Root bind:open bind:position bind:size {...localProps} {...attachments(props)} />
