<script module lang="ts">
  import { menu, type MenuVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuRootProviderProps = ComponentProps<typeof Menu.RootProvider> & MenuVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideMenuStyles } from "./menu-styles"

  let { ...props }: MenuRootProviderProps = $props()
  const [variantProps, localProps] = $derived(menu.splitVariantProps(props))
  const styles = $derived(menu(variantProps))
  provideMenuStyles(() => styles)
</script>

<Menu.RootProvider {...localProps} {...attachments(props)} />
