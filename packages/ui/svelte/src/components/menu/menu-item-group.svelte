<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuItemGroupProps = Omit<ComponentProps<typeof Menu.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: MenuItemGroupProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.ItemGroup bind:ref {id} {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
