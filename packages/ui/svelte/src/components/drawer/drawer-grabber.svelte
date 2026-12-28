<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerGrabberProps = ComponentProps<typeof Drawer.Grabber> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerGrabberProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Grabber bind:ref {...props} data-slot="grabber" class={[!unstyled && styles().grabber, className]} />
