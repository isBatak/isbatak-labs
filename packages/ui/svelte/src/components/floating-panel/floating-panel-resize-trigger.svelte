<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelResizeTriggerProps = ComponentProps<typeof FloatingPanel.ResizeTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelResizeTriggerProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.ResizeTrigger
  bind:ref
  {...props}
  data-slot="resizeTrigger"
  class={[!unstyled && styles().resizeTrigger, className]}
/>
