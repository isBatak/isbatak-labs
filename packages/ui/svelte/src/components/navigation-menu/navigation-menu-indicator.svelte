<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuIndicatorProps = ComponentProps<typeof NavigationMenu.Indicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuIndicatorProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.Indicator
  bind:ref
  {...props}
  data-slot="indicator"
  class={[!unstyled && styles().indicator, className]}
/>
