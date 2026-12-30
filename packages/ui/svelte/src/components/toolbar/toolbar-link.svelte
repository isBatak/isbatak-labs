<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toolbar } from "./toolbar-parts"

  export type ToolbarLinkProps = ComponentProps<typeof Toolbar.Link> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useToolbarStyles } from "./toolbar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToolbarLinkProps = $props()
  const styles = useToolbarStyles()
</script>

<Toolbar.Link bind:ref {...props} data-slot="link" class={[!unstyled && styles().link, className]} />
