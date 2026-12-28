<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuListProps = ComponentProps<typeof NavigationMenu.List> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuListProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.List
  bind:ref
  {...props}
  data-slot="list"
  class={[!unstyled && styles().list, className]}
/>
