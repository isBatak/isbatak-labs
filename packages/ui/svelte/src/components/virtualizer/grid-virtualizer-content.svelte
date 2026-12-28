<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type GridVirtualizerContentProps = HTMLArkProps<"div"> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { useGridVirtualizerContext } from "./virtualizer-store.svelte"
  import { useVirtualizerStyles } from "./virtualizer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: GridVirtualizerContentProps = $props()
  const styles = useVirtualizerStyles()
  const virtualizer = useGridVirtualizerContext()
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(virtualizer().getContentProps(), props)}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
/>
