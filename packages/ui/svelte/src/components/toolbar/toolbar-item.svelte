<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toolbar } from "./toolbar-parts"

  export type ToolbarItemProps = ComponentProps<typeof Toolbar.Item> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useToolbarStyles } from "./toolbar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToolbarItemProps = $props()
  const styles = useToolbarStyles()
</script>

<Toolbar.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
