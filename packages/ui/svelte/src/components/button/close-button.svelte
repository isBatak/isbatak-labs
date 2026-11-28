<script module lang="ts">
  import type { IconButtonProps } from "./icon-button.svelte"

  export type CloseButtonProps = IconButtonProps
</script>

<script lang="ts">
  import { css } from "@isbatak/panda-ds/css"

  import Icon from "../icon/icon.svelte"
  import IconButton from "./icon-button.svelte"

  let { ref = $bindable(null), children, class: className, ...props }: CloseButtonProps = $props()
</script>

<IconButton bind:ref variant="ghost" aria-label="Close" {...props} class={[css({ rounded: "full" }), className]}>
  {#if children}
    {@render children()}
  {:else}
    <Icon name="close" />
  {/if}
</IconButton>
