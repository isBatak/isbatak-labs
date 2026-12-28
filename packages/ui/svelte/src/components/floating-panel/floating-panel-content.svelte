<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FloatingPanel } from "./floating-panel-parts"

  export type FloatingPanelContentProps = ComponentProps<typeof FloatingPanel.Content> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFloatingPanelStyles } from "./floating-panel-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FloatingPanelContentProps = $props()
  const styles = useFloatingPanelStyles()
</script>

<FloatingPanel.Content
  bind:ref
  {...props}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
/>
