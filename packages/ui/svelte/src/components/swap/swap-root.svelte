<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Swap } from "./swap-parts"
  import { swap, type SwapVariantProps } from "@isbatak/panda-ds/recipes"

  export type SwapRootProps = ComponentProps<typeof Swap.Root> & SwapVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSwapStyles } from "./swap-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SwapRootProps = $props()
  const [variantProps, localProps] = $derived(swap.splitVariantProps(props))
  const styles = $derived(swap(variantProps))
  provideSwapStyles(() => styles)
</script>

<Swap.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
