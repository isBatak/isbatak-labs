<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Marquee } from "./marquee-parts"
  import { marquee, type MarqueeVariantProps } from "@isbatak/panda-ds/recipes"

  export type MarqueeRootProviderProps = ComponentProps<typeof Marquee.RootProvider> &
    MarqueeVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideMarqueeStyles } from "./marquee-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MarqueeRootProviderProps = $props()
  const [variantProps, localProps] = $derived(marquee.splitVariantProps(props))
  const styles = $derived(marquee(variantProps))
  provideMarqueeStyles(() => styles)
</script>

<Marquee.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
