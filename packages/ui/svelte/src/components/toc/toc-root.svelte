<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toc } from "./toc-parts"
  import { toc, type TocVariantProps } from "@isbatak/panda-ds/recipes"

  export type TocRootProps = ComponentProps<typeof Toc.Root> & TocVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTocStyles } from "./toc-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    activeIds = $bindable(),
    unstyled,
    class: className,
    ...props
  }: TocRootProps = $props()
  const [variantProps, localProps] = $derived(toc.splitVariantProps(props))
  const styles = $derived(toc(variantProps))
  provideTocStyles(() => styles)
</script>

<Toc.Root
  bind:ref
  bind:activeIds
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
