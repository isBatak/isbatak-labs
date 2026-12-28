<script module lang="ts">
  import { Menu, type MenuItemPartProps } from "./menu-parts.svelte"

  export type MenuCheckboxItemProps = MenuItemPartProps & {
    /** Whether the item is checked. */
    checked?: boolean | undefined
    /** Called with the new checked state when the item is picked. */
    onCheckedChange?: ((checked: boolean) => void) | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let {
    ref = $bindable(null),
    checked = $bindable(),
    onCheckedChange,
    unstyled,
    class: className,
    ...props
  }: MenuCheckboxItemProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Item
  bind:ref
  {...props}
  type="checkbox"
  checked={checked ?? false}
  onCheckedChange={(next) => {
    checked = next
    onCheckedChange?.(next)
  }}
  data-slot="item"
  class={[!unstyled && styles().item, className]}
/>
