<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Collapsible } from "./collapsible-parts"
  import { collapsible, type CollapsibleVariantProps } from "@isbatak/panda-ds/recipes"

  export type CollapsibleRootProviderProps = ComponentProps<typeof Collapsible.RootProvider> & CollapsibleVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideCollapsibleStyles } from "./collapsible-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CollapsibleRootProviderProps = $props()
  const [variantProps, localProps] = $derived(collapsible.splitVariantProps(props))
  const styles = $derived(collapsible(variantProps))
  provideCollapsibleStyles(() => styles)
</script>

<Collapsible.RootProvider bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
