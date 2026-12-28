<script module lang="ts">
  import { menubar, type MenubarVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Menubar } from "./menubar-parts"

  export type MenubarRootProps = ComponentProps<typeof Menubar.Root> &
    MenubarVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideMenubarStyles } from "./menubar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MenubarRootProps = $props()
  const [variantProps, localProps] = $derived(menubar.splitVariantProps(props))
  const styles = $derived(menubar(variantProps))
  provideMenubarStyles(() => styles)
</script>

<Menubar.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
