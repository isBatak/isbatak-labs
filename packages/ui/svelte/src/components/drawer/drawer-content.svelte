<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerContentProps = ComponentProps<typeof Drawer.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, onpointerdown, ...props }: DrawerContentProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Content
  bind:ref
  {...props}
  onpointerdown={(event) => {
    onpointerdown?.(event)
    event.stopPropagation()
  }}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
/>
