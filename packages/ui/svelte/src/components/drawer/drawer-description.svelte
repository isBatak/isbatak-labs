<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerDescriptionProps = ComponentProps<typeof Drawer.Description> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerDescriptionProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Description
  bind:ref
  {...props}
  data-slot="description"
  class={[!unstyled && styles().description, className]}
/>
