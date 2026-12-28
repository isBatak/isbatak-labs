<script module lang="ts">
  import { Menu, type MenuItemPartProps } from "./menu-parts.svelte"

  export type MenuItemProps = MenuItemPartProps & {
    /** Called when the item is picked. */
    onSelect?: (() => void) | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuItemProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
