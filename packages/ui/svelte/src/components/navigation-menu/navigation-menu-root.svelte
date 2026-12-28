<script module lang="ts">
  import { navigationMenu, type NavigationMenuVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { NavigationMenu } from "./navigation-menu-parts"

  export type NavigationMenuRootProps = ComponentProps<typeof NavigationMenu.Root> &
    NavigationMenuVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideNavigationMenuStyles } from "./navigation-menu-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    positioning,
    unstyled,
    class: className,
    ...props
  }: NavigationMenuRootProps = $props()
  const [variantProps, localProps] = $derived(navigationMenu.splitVariantProps(props))
  const styles = $derived(navigationMenu(variantProps))
  provideNavigationMenuStyles(() => styles)
</script>

<NavigationMenu.Root
  bind:ref
  bind:value
  positioning={{ gutter: 0, ...positioning }}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
