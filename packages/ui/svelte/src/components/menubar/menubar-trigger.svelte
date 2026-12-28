<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "../menu/menu-parts.svelte"

  export type MenubarTriggerProps = ComponentProps<typeof Menu.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenubarStyles } from "./menubar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenubarTriggerProps = $props()
  const styles = useMenubarStyles()
</script>

<Menu.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
