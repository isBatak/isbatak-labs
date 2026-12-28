<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuItemProps = ComponentProps<typeof NavigationMenu.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuItemProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.Item
  bind:ref
  {...props}
  data-slot="item"
  class={[!unstyled && styles().item, className]}
/>
