<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerBackdropProps = ComponentProps<typeof Drawer.Backdrop> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerBackdropProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Backdrop bind:ref {...props} data-slot="backdrop" class={[!unstyled && styles().backdrop, className]} />
