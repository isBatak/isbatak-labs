<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuViewportProps = ComponentProps<typeof NavigationMenu.Viewport> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuViewportProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.Viewport
  bind:ref
  {...props}
  data-slot="viewport"
  class={[!unstyled && styles().viewport, className]}
/>
