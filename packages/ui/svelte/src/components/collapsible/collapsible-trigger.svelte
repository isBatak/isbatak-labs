<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Collapsible } from "./collapsible-parts"

  export type CollapsibleTriggerProps = ComponentProps<typeof Collapsible.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCollapsibleStyles } from "./collapsible-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CollapsibleTriggerProps = $props()
  const styles = useCollapsibleStyles()
</script>

<Collapsible.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
