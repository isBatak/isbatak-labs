<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuTriggerItemProps = ComponentProps<typeof Menu.TriggerItem> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuTriggerItemProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.TriggerItem bind:ref {...props} data-slot="triggerItem" class={[!unstyled && styles().triggerItem, className]} />
