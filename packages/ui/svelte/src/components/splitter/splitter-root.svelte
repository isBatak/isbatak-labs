<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Splitter } from "./splitter-parts"
  import { splitter, type SplitterVariantProps } from "@isbatak/panda-ds/recipes"

  export type SplitterRootProps = ComponentProps<typeof Splitter.Root> &
    SplitterVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSplitterStyles } from "./splitter-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), size = $bindable(), unstyled, class: className, ...props }: SplitterRootProps = $props()
  const [variantProps, localProps] = $derived(splitter.splitVariantProps(props))
  const styles = $derived(splitter(variantProps))
  provideSplitterStyles(() => styles)
</script>

<Splitter.Root
  bind:ref
  bind:size
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
