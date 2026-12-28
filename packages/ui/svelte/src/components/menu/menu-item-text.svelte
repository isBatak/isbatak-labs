<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuItemTextProps = ComponentProps<typeof Menu.ItemText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuItemTextProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
