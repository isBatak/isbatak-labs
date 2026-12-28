<script module lang="ts">
  import { drawer, type DrawerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerRootProviderProps = ComponentProps<typeof Drawer.RootProvider> & DrawerVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideDrawerStyles } from "./drawer-styles"

  let { lazyMount = true, unmountOnExit = true, ...props }: DrawerRootProviderProps = $props()
  const [variantProps, localProps] = $derived(drawer.splitVariantProps(props))
  const styles = $derived(drawer(variantProps))
  provideDrawerStyles(() => styles)
</script>

<Drawer.RootProvider {lazyMount} {unmountOnExit} {...localProps} {...attachments(props)} />
