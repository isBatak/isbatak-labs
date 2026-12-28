<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuTriggerProps = ComponentProps<typeof NavigationMenu.Trigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuTriggerProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.Trigger
  bind:ref
  {...props}
  data-slot="trigger"
  class={[!unstyled && styles().trigger, className]}
/>
