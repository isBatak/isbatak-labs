<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuItemIndicatorProps = ComponentProps<typeof NavigationMenu.ItemIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuItemIndicatorProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.ItemIndicator
  bind:ref
  {...props}
  data-slot="itemIndicator"
  class={[!unstyled && styles().itemIndicator, className]}
/>
