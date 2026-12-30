<script module lang="ts">
  import { toolbar, type ToolbarVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Toolbar } from "./toolbar-parts"

  export type ToolbarRootProviderProps = ComponentProps<typeof Toolbar.RootProvider> &
    ToolbarVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideToolbarStyles } from "./toolbar-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: ToolbarRootProviderProps = $props()
  const [variantProps, localProps] = $derived(toolbar.splitVariantProps(props))
  const styles = $derived(toolbar(variantProps))
  provideToolbarStyles(() => styles)
</script>

<Toolbar.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
