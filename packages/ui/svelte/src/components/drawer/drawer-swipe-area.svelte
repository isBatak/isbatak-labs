<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerSwipeAreaProps = ComponentProps<typeof Drawer.SwipeArea> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerSwipeAreaProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.SwipeArea bind:ref {...props} data-slot="swipeArea" class={[!unstyled && styles().swipeArea, className]} />
