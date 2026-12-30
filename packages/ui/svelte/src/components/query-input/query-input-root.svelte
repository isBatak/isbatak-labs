<script module lang="ts">
  import { queryInput, type QueryInputVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/query-input"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof QueryInput.Root>,
    machine.Props<T>
  > &
    QueryInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideQueryInputStyles } from "./query-input-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    highlightedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: QueryInputRootProps<T> = $props()
  const [variantProps, localProps] = $derived(queryInput.splitVariantProps(props))
  const styles = $derived(queryInput(variantProps))
  provideQueryInputStyles(() => styles)
</script>

<QueryInput.Root
  bind:ref
  bind:value
  bind:open
  bind:highlightedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
