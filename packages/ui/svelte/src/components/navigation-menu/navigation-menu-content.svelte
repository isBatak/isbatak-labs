<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuContentProps = ComponentProps<typeof NavigationMenu.Content> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Portal } from "../portal"
  import { useNavigationMenuStyles } from "./navigation-menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NavigationMenuContentProps = $props()
  const styles = useNavigationMenuStyles()
  const scope = NavigationMenu.useContext()!
  const viewport = $derived(scope.api.hasViewport ? scope.api.getViewportNode() : null)
</script>

{#snippet content()}
  <NavigationMenu.Content
  bind:ref
  {...props}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
/>
{/snippet}

{#if viewport}
  <NavigationMenu.ViewportProxy />
  <NavigationMenu.TriggerProxy />
  <Portal container={viewport}>{@render content()}</Portal>
{:else}
  {@render content()}
{/if}
