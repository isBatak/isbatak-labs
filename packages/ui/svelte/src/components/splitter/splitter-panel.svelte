<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Splitter } from "./splitter-parts"

  export type SplitterPanelProps = ComponentProps<typeof Splitter.Panel> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSplitterStyles } from "./splitter-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SplitterPanelProps = $props()
  const styles = useSplitterStyles()
</script>

<Splitter.Panel bind:ref {...props} data-slot="panel" class={[!unstyled && styles().panel, className]} />
