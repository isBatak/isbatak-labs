<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerPositionerProps = ComponentProps<typeof Drawer.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerPositionerProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
