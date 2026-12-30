<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toolbar } from "./toolbar-parts"

  export type ToolbarGroupProps = ComponentProps<typeof Toolbar.Group> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useToolbarStyles } from "./toolbar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToolbarGroupProps = $props()
  const styles = useToolbarStyles()
</script>

<Toolbar.Group bind:ref {...props} data-slot="group" class={[!unstyled && styles().group, className]} />
