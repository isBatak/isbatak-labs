<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Splitter } from "./splitter-parts"
  import { splitter, type SplitterVariantProps } from "@isbatak/panda-ds/recipes"

  export type SplitterRootProviderProps = ComponentProps<typeof Splitter.RootProvider> &
    SplitterVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSplitterStyles } from "./splitter-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SplitterRootProviderProps = $props()
  const [variantProps, localProps] = $derived(splitter.splitVariantProps(props))
  const styles = $derived(splitter(variantProps))
  provideSplitterStyles(() => styles)
</script>

<Splitter.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
