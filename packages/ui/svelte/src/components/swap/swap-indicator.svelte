<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Swap } from "./swap-parts"

  export type SwapIndicatorProps = ComponentProps<typeof Swap.Indicator> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSwapStyles } from "./swap-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SwapIndicatorProps = $props()
  const styles = useSwapStyles()
</script>

<Swap.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
