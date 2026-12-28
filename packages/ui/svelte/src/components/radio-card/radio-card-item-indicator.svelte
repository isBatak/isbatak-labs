<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type RadioCardItemIndicatorProps = ComponentProps<typeof RadioGroup.ItemControl> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useRadioCardStyles } from "./radio-card-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: RadioCardItemIndicatorProps = $props()
  const styles = useRadioCardStyles()
</script>

<RadioGroup.ItemControl
  bind:ref
  {...props}
  data-slot="itemIndicator"
  class={[!unstyled && styles().itemIndicator, className]}
>
  {#if children}
    {@render children()}
  {:else}
    <span class="dot"></span>
  {/if}
</RadioGroup.ItemControl>
