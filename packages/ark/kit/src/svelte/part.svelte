<script lang="ts">
  import type { AnyRecord } from "../core/types.js"
  import type { Setup } from "./view.svelte.js"
  import Render from "./render.svelte"

  let { setup, props }: { setup: Setup; props: AnyRecord } = $props()
  // svelte-ignore state_referenced_locally
  const view = setup(props, "")
</script>

<Render {view} />
