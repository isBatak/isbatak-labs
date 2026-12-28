<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type WindowVirtualizerContentProps = HTMLArkProps<"div"> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { useWindowVirtualizerContext } from "./virtualizer-store.svelte"
  import { useVirtualizerStyles } from "./virtualizer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: WindowVirtualizerContentProps = $props()
  const styles = useVirtualizerStyles()
  const virtualizer = useWindowVirtualizerContext()
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(virtualizer().getContentProps(), props)}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
/>
