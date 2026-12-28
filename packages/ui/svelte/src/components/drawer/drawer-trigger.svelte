<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerTriggerProps = ComponentProps<typeof Drawer.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerTriggerProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
