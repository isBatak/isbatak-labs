<script module lang="ts">
  import type { Snippet } from "svelte"
  import type { HTMLAttributes } from "svelte/elements"

  export interface SwitchIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
    unstyled?: boolean | undefined
    fallback?: Snippet | undefined
  }
</script>

<script lang="ts">
  import { Switch } from "./switch-parts"
  import { useSwitchStyles } from "./switch-styles"

  let { fallback, children, unstyled, class: className, ...props }: SwitchIndicatorProps = $props()
  const switchScope = Switch.useContext()!
  const styles = useSwitchStyles()
</script>

<span
  data-checked={switchScope.api.checked ? "" : undefined}
  {...props}
  data-slot="indicator"
  class={[!unstyled && styles().indicator, className]}
>
  {#if switchScope.api.checked}{@render children?.()}{:else}{@render fallback?.()}{/if}
</span>
