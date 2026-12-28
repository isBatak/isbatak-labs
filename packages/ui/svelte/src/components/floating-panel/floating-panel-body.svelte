<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelBodyProps = ComponentProps<typeof FloatingPanel.Body> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelBodyProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Body
  bind:ref
  {...props}
  data-slot="body"
  class={[!unstyled && styles().body, className]}
/>
