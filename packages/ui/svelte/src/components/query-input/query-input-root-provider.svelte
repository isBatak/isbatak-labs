<script module lang="ts">
  import { queryInput, type QueryInputVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputRootProviderProps = ComponentProps<typeof QueryInput.RootProvider> &
    QueryInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideQueryInputStyles } from "./query-input-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: QueryInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(queryInput.splitVariantProps(props))
  const styles = $derived(queryInput(variantProps))
  provideQueryInputStyles(() => styles)
</script>

<QueryInput.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
