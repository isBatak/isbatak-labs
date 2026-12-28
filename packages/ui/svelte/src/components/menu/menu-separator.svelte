<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuSeparatorProps = ComponentProps<typeof Menu.Separator> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuSeparatorProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.Separator bind:ref {...props} data-slot="separator" class={[!unstyled && styles().separator, className]} />
