<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelTitleProps = ComponentProps<typeof FloatingPanel.Title> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelTitleProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Title
  bind:ref
  {...props}
  data-slot="title"
  class={[!unstyled && styles().title, className]}
/>
