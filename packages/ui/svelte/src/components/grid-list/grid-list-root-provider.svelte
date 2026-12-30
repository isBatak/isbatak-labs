<script module lang="ts">
  import { gridList, type GridListVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { GridList } from "./grid-list-parts"

  export type GridListRootProviderProps = ComponentProps<typeof GridList.RootProvider> &
    GridListVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideGridListStyles } from "./grid-list-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: GridListRootProviderProps = $props()
  const [variantProps, localProps] = $derived(gridList.splitVariantProps(props))
  const styles = $derived(gridList(variantProps))
  provideGridListStyles(() => styles)
</script>

<GridList.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
