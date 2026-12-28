<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelPositionerProps = ComponentProps<typeof FloatingPanel.Positioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelPositionerProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Positioner
  bind:ref
  {...props}
  data-slot="positioner"
  class={[!unstyled && styles().positioner, className]}
/>
