<script module lang="ts">
  import type { Snippet } from "svelte"
  import type { HTMLButtonAttributes } from "svelte/elements"

  export interface MenuCloseTriggerProps extends HTMLButtonAttributes {
    unstyled?: boolean | undefined
    ref?: HTMLButtonElement | null
    asChild?: Snippet<[() => Record<string, unknown>]> | undefined
  }
</script>

<script lang="ts">
  import { CloseButton } from "../button"
  import { Menu } from "./menu-parts.svelte"
  import { useMenuStyles } from "./menu-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    asChild,
    onclick,
    ...props
  }: MenuCloseTriggerProps = $props()
  const menu = Menu.useContext()
  const styles = useMenuStyles()

  const mergedProps = $derived({
    type: "button" as const,
    "aria-label": "Close",
    ...props,
    onclick: (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => {
      onclick?.(event)
      if (event.defaultPrevented) return
      menu?.api.setOpen(false)
    },
    "data-slot": "closeTrigger",
    class: [!unstyled && styles().closeTrigger, className],
  })
</script>

{#if asChild}
  {@render asChild(() => mergedProps)}
{:else if !children}
  <CloseButton {...mergedProps} size="sm" />
{:else}
  <button bind:this={ref} {...mergedProps}>{@render children?.()}</button>
{/if}
