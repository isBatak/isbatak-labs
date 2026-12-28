<script module lang="ts">
  import type { Snippet } from "svelte"
  import type { HTMLAttributes } from "svelte/elements"

  export interface SwitchThumbIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
    fallback?: Snippet | undefined
  }
</script>

<script lang="ts">
  import { Switch } from "./switch-parts"

  let { fallback, children, class: className, ...props }: SwitchThumbIndicatorProps = $props()
  const switchScope = Switch.useContext()!
</script>

<span data-checked={switchScope.api.checked ? "" : undefined} {...props} class={className}>
  {#if switchScope.api.checked}{@render children?.()}{:else}{@render fallback?.()}{/if}
</span>
