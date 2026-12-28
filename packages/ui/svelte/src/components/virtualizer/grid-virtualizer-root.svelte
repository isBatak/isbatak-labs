<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import { virtualizer, type VirtualizerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { UseGridVirtualizerReturn } from "./virtualizer-store.svelte"

  export type GridVirtualizerRootProps = HTMLArkProps<"div"> &
    VirtualizerVariantProps & {
      /** What `useGridVirtualizer` returned. */
      value: UseGridVirtualizerReturn
      unstyled?: boolean | undefined
    }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { provideGridVirtualizer } from "./virtualizer-store.svelte"
  import { provideVirtualizerStyles } from "./virtualizer-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value,
    unstyled,
    class: className,
    ...props
  }: GridVirtualizerRootProps = $props()
  const [variantProps, localProps] = $derived(virtualizer.splitVariantProps(props))
  const styles = $derived(virtualizer(variantProps))
  provideVirtualizerStyles(() => styles)
  provideGridVirtualizer(() => value)
</script>

<Ark
  as="div"
  bind:ref
  {@attach value.attach}
  {...mergeProps(value.getRootProps(), localProps, attachments(props))}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
