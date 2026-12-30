<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toolbar } from "./toolbar-parts"

  export type ToolbarSeparatorProps = ComponentProps<typeof Toolbar.Separator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useToolbarStyles } from "./toolbar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToolbarSeparatorProps = $props()
  const styles = useToolbarStyles()
</script>

<Toolbar.Separator bind:ref {...props} data-slot="separator" class={[!unstyled && styles().separator, className]} />
