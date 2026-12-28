<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuContentProps = ComponentProps<typeof Menu.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import MenuList from "./menu-list.svelte"
  import { useMenuStyles } from "./menu-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    asChild,
    render,
    ...props
  }: MenuContentProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Content
  bind:ref
  {...props}
  {asChild}
  {render}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
>
  <MenuList {children} />
</Menu.Content>
