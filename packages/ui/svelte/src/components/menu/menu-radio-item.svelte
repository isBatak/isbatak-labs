<script module lang="ts">
  import { Menu, type MenuItemPartProps, useMenuRadioGroup } from "./menu-parts.svelte"

  export type MenuRadioItemProps = MenuItemPartProps & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuRadioItemProps = $props()
  const group = useMenuRadioGroup()
  const styles = useMenuStyles()
</script>

<Menu.Item
  bind:ref
  {...props}
  type="radio"
  checked={group?.value === props.value}
  onCheckedChange={() => group?.pick(props.value)}
  data-slot="item"
  class={[!unstyled && styles().item, className]}
/>
