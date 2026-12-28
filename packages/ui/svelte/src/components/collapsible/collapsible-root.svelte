<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Collapsible } from "./collapsible-parts"
  import { collapsible, type CollapsibleVariantProps } from "@isbatak/panda-ds/recipes"

  export type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root> & CollapsibleVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideCollapsibleStyles } from "./collapsible-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), open = $bindable(), unstyled, class: className, ...props }: CollapsibleRootProps = $props()
  const [variantProps, localProps] = $derived(collapsible.splitVariantProps(props))
  const styles = $derived(collapsible(variantProps))
  provideCollapsibleStyles(() => styles)
</script>

<Collapsible.Root bind:ref bind:open {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
