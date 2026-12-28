<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelHeaderProps = ComponentProps<typeof FloatingPanel.Header> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelHeaderProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Header
  bind:ref
  {...props}
  data-slot="header"
  class={[!unstyled && styles().header, className]}
/>
