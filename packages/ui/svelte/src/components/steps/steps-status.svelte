<script module lang="ts">
  import type { Snippet } from "svelte"

  export interface StepsStatusProps {
    complete: Snippet
    incomplete: Snippet
    current?: Snippet | undefined
  }
</script>

<script lang="ts">
  import { Steps } from "./steps-parts"

  let { complete, incomplete, current }: StepsStatusProps = $props()
  const item = Steps.useItemContext()
</script>

{#if item.current.current}
  {@render (current ?? incomplete)()}
{:else if item.current.completed}
  {@render complete()}
{:else}
  {@render incomplete()}
{/if}
