<script module lang="ts">
  import type { Snippet } from "svelte"

  export interface PortalProps {
    /** Where the children go. Defaults to the body. */
    container?: HTMLElement | null | undefined
    /** Render the children in place instead. */
    disabled?: boolean | undefined
    children?: Snippet | undefined
  }
</script>

<script lang="ts">
  import { type Component, getAllContexts, mount, tick, unmount } from "svelte"

  let { container, disabled = false, children }: PortalProps = $props()
  const context = getAllContexts()

  $effect(() => {
    const content = children
    if (disabled || !content) return
    const target = container ?? document.body
    let instance: Record<string, unknown> | undefined
    let stopped = false
    void tick().then(() => {
      if (!stopped) instance = mount(content as unknown as Component, { target, context })
    })
    return () => {
      stopped = true
      if (instance) void unmount(instance)
    }
  })
</script>

{#if disabled}{@render children?.()}{/if}
