<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerGrabberIndicatorProps = ComponentProps<typeof Drawer.GrabberIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDrawerStyles } from "./drawer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerGrabberIndicatorProps = $props()
  const styles = useDrawerStyles()
</script>

<Drawer.GrabberIndicator
  bind:ref
  {...props}
  data-slot="grabberIndicator"
  class={[!unstyled && styles().grabberIndicator, className]}
/>
