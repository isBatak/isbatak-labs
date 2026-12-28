<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuIndicatorProps = ComponentProps<typeof Menu.Indicator> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: MenuIndicatorProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]}>
  {#if children}{@render children()}{:else}<Icon name="chevron-down" />{/if}
</Menu.Indicator>
