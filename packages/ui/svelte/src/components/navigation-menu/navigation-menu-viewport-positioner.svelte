<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuViewportPositionerProps = ComponentProps<typeof NavigationMenu.ViewportPositioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuViewportPositionerProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.ViewportPositioner
  bind:ref
  {...props}
  data-slot="viewportPositioner"
  class={[!unstyled && styles().viewportPositioner, className]}
/>
