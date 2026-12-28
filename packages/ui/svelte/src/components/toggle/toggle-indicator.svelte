<script module lang="ts">
  import type { ComponentProps, Snippet } from "svelte"
  import { Toggle } from "./toggle-parts"

  export type ToggleIndicatorProps = ComponentProps<typeof Toggle.Indicator> & {
    /** What to show while the toggle is not pressed. */
    fallback?: Snippet | undefined
  }
</script>

<script lang="ts">
  let { ref = $bindable(null), children, fallback, ...props }: ToggleIndicatorProps = $props()
  const toggle = Toggle.useContext()
</script>

<Toggle.Indicator bind:ref {...props}>
  {#if toggle?.api.pressed}{@render children?.()}{:else}{@render fallback?.()}{/if}
</Toggle.Indicator>
