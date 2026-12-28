<script module lang="ts">
  import { menu, type MenuVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Menu } from "./menu-parts.svelte"

  export type MenuRootProps = ComponentProps<typeof Menu.Root> & MenuVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideMenuStyles } from "./menu-styles"

  let {
    open = $bindable(),
    highlightedValue = $bindable(),
    triggerValue = $bindable(),
    ...props
  }: MenuRootProps = $props()
  const [variantProps, localProps] = $derived(menu.splitVariantProps(props))
  const styles = $derived(menu(variantProps))
  provideMenuStyles(() => styles)
</script>

<Menu.Root bind:open bind:highlightedValue bind:triggerValue {...localProps} {...attachments(props)} />
