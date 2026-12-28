<svelte:options namespace="svg" />

<script lang="ts">
  import type { Snippet } from "svelte"
  import type { AnyRecord } from "../core/types.js"

  let { tag, attrs, children }: { tag: string; attrs: AnyRecord; children?: Snippet | undefined } = $props()
</script>

<svelte:element this={tag} {...attrs}>{@render children?.()}</svelte:element>
