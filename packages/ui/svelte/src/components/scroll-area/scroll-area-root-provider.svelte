<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollArea } from "./scroll-area-parts"
  import { scrollArea, type ScrollAreaVariantProps } from "@isbatak/panda-ds/recipes"

  export type ScrollAreaRootProviderProps = ComponentProps<typeof ScrollArea.RootProvider> &
    ScrollAreaVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideScrollAreaStyles } from "./scroll-area-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ScrollAreaRootProviderProps = $props()
  const [variantProps, localProps] = $derived(scrollArea.splitVariantProps(props))
  const styles = $derived(scrollArea(variantProps))
  provideScrollAreaStyles(() => styles)
</script>

<ScrollArea.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
