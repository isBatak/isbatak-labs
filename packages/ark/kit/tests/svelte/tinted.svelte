<script lang="ts">
  import { Ark, type HTMLArkProps } from "../../src/svelte"

  let { tint = "cool", ref = $bindable(null), ...props }: HTMLArkProps<"div"> & { tint?: string } = $props()
</script>

<Ark as="div" bind:ref {...props} class="tint-{tint}" />
