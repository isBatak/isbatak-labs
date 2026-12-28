<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuContextTriggerProps = ComponentProps<typeof Menu.ContextTrigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenuContextTriggerProps = $props()
  const styles = useMenuStyles()
</script>

<Menu.ContextTrigger
  bind:ref
  {...props}
  data-slot="contextTrigger"
  class={[!unstyled && styles().contextTrigger, className]}
/>
