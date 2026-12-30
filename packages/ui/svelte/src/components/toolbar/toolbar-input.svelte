<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toolbar } from "./toolbar-parts"

  export type ToolbarInputProps = ComponentProps<typeof Toolbar.Input> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useToolbarStyles } from "./toolbar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToolbarInputProps = $props()
  const styles = useToolbarStyles()
</script>

<Toolbar.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
