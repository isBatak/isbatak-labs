<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelTriggerProps = ComponentProps<typeof FloatingPanel.Trigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelTriggerProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Trigger
  bind:ref
  {...props}
  data-slot="trigger"
  class={[!unstyled && styles().trigger, className]}
/>
