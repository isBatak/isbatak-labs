<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuPositionerProps = ComponentProps<typeof Menu.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuPositionerProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
