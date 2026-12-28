<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"
  import { floatingPanel, type FloatingPanelVariantProps } from "@isbatak/panda-ds/recipes"

  export type FloatingPanelRootProviderProps = ComponentProps<typeof FloatingPanel.RootProvider> &
    FloatingPanelVariantProps
</script>

<script lang="ts">
  import { provideFloatingPanelStyles } from "./floating-panel-styles"
  import { attachments } from "../../utils/attachments"

  let props: FloatingPanelRootProviderProps = $props()
  const [variantProps, localProps] = $derived(floatingPanel.splitVariantProps(props))
  const styles = $derived(floatingPanel(variantProps))
  provideFloatingPanelStyles(() => styles)
</script>

<FloatingPanel.RootProvider {...localProps} {...attachments(props)} />
