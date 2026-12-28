<script module lang="ts">
  import { drawer, type DrawerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Drawer } from "./drawer-parts.svelte"

  export type DrawerRootProps = ComponentProps<typeof Drawer.Root> & DrawerVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideDrawerStyles } from "./drawer-styles"

  const swipeDirections = { start: "start", end: "end", top: "up", bottom: "down" } as const

  let {
    open = $bindable(),
    snapPoint = $bindable(),
    triggerValue = $bindable(),
    lazyMount = true,
    unmountOnExit = true,
    ...props
  }: DrawerRootProps = $props()
  const placement = $derived(props.placement ?? (props.swipeDirection ? undefined : "end"))
  const swipeDirection = $derived(typeof placement === "string" ? swipeDirections[placement] : undefined)
  const [variantProps, localProps] = $derived(drawer.splitVariantProps({ ...props, placement }))
  const styles = $derived(drawer(variantProps))
  provideDrawerStyles(() => styles)
</script>

<Drawer.Root
  bind:open
  bind:snapPoint
  bind:triggerValue
  {lazyMount}
  {unmountOnExit}
  {swipeDirection}
  {...localProps}
  {...attachments(props)}
/>
