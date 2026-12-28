<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerTitleProps = ComponentProps<typeof Drawer.Title> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerTitleProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Title bind:ref {...props} data-slot="title" class={[!unstyled && styles().title, className]} />
