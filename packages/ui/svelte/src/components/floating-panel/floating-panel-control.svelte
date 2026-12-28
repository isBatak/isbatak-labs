<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelControlProps = ComponentProps<typeof FloatingPanel.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelControlProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Control
  bind:ref
  {...props}
  data-slot="control"
  class={[!unstyled && styles().control, className]}
/>
