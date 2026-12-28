<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuLinkProps = ComponentProps<typeof NavigationMenu.Link> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuLinkProps = $props()
  const styles = useNavigationMenuStyles()
</script>

<NavigationMenu.Link
  bind:ref
  {...props}
  data-slot="link"
  class={[!unstyled && styles().link, className]}
/>
