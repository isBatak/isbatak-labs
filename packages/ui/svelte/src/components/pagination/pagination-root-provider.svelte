<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Pagination } from "./pagination-parts"
  import { pagination, type PaginationVariantProps } from "@isbatak/panda-ds/recipes"

  export type PaginationRootProviderProps = ComponentProps<typeof Pagination.RootProvider> &
    PaginationVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { providePaginationStyles } from "./pagination-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PaginationRootProviderProps = $props()
  const [variantProps, localProps] = $derived(pagination.splitVariantProps(props))
  const styles = $derived(pagination(variantProps))
  providePaginationStyles(() => styles)
</script>

<Pagination.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
