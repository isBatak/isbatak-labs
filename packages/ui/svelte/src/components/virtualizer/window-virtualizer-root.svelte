<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import { virtualizer, type VirtualizerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { UseWindowVirtualizerReturn } from "./virtualizer-store.svelte"

  export type WindowVirtualizerRootProps = HTMLArkProps<"div"> &
    VirtualizerVariantProps & {
      /** What `useWindowVirtualizer` returned. */
      value: UseWindowVirtualizerReturn
      unstyled?: boolean | undefined
    }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { provideWindowVirtualizer } from "./virtualizer-store.svelte"
  import { provideVirtualizerStyles } from "./virtualizer-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value,
    unstyled,
    class: className,
    ...props
  }: WindowVirtualizerRootProps = $props()
  const [variantProps, localProps] = $derived(virtualizer.splitVariantProps(props))
  const styles = $derived(virtualizer(variantProps))
  provideVirtualizerStyles(() => styles)
  provideWindowVirtualizer(() => value)
</script>

<Ark
  as="div"
  bind:ref
  {@attach value.attach}
  {...mergeProps(value.getRootProps(), localProps, attachments(props))}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
