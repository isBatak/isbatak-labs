<script module lang="ts">
  import type { Snippet } from "svelte"

  export interface DrawerStackProps {
    children?: Snippet | undefined
  }
</script>

<script lang="ts">
  import { provideDrawerStack } from "./drawer-parts.svelte"

  let { children }: DrawerStackProps = $props()
  provideDrawerStack()
</script>

{@render children?.()}
