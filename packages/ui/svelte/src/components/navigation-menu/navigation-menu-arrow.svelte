<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuArrowProps = ComponentProps<typeof NavigationMenu.Arrow> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuArrowProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.Arrow
  bind:ref
  {...props}
  data-slot="arrow"
  class={[!unstyled && styles().arrow, className]}
/>
