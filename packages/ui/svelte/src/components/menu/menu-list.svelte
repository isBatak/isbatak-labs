<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuListProps = ComponentProps<typeof Menu.List> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuListProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.List bind:ref {...props} data-slot="list" class={[!unstyled && styles().list, className]} />
