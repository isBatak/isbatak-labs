<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelDragTriggerProps = ComponentProps<typeof FloatingPanel.DragTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelDragTriggerProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.DragTrigger
  bind:ref
  {...props}
  data-slot="dragTrigger"
  class={[!unstyled && styles().dragTrigger, className]}
/>
