<script module lang="ts">
  import type { HTMLAttributes } from "svelte/elements"

  export interface StepsNumberProps extends HTMLAttributes<HTMLSpanElement> {
    ref?: HTMLSpanElement | null
  }
</script>

<script lang="ts">
  import { Steps } from "./steps-parts"

  let { ref = $bindable(null), children, ...props }: StepsNumberProps = $props()
  const item = Steps.useItemContext()
</script>

<span bind:this={ref} {...props}>{#if children}{@render children()}{:else}{item.current.index + 1}{/if}</span>
