<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuArrowProps = ComponentProps<typeof Menu.Arrow> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuArrowProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Arrow bind:ref {...props} data-slot="arrow" class={[!unstyled && styles().arrow, className]} />
