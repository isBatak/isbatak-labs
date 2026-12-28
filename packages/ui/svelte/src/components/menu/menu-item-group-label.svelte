<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuItemGroupLabelProps = ComponentProps<typeof Menu.ItemGroupLabel> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuItemGroupLabelProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.ItemGroupLabel
  bind:ref
  {...props}
  data-slot="itemGroupLabel"
  class={[!unstyled && styles().itemGroupLabel, className]}
/>
