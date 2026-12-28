<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import type { VirtualItem } from "@zag-js/virtualizer"

  export type WindowVirtualizerItemProps = HTMLArkProps<"div"> & {
    item: VirtualItem
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { useWindowVirtualizerContext } from "./virtualizer-store.svelte"
  import { useVirtualizerStyles } from "./virtualizer-styles"

  let { ref = $bindable(null), item, unstyled, class: className, ...props }: WindowVirtualizerItemProps = $props()
  const styles = useVirtualizerStyles()
  const virtualizer = useWindowVirtualizerContext()
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(virtualizer().getItemProps(item), props)}
  data-slot="item"
  class={[!unstyled && styles().item, className]}
/>
