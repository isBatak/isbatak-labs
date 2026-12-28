<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Pagination } from "./pagination-parts"
  import { pagination, type PaginationVariantProps } from "@isbatak/panda-ds/recipes"

  export type PaginationRootProps = ComponentProps<typeof Pagination.Root> &
    PaginationVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { providePaginationStyles } from "./pagination-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    page = $bindable(),
    pageSize = $bindable(),
    unstyled,
    class: className,
    ...props
  }: PaginationRootProps = $props()
  const [variantProps, localProps] = $derived(pagination.splitVariantProps(props))
  const styles = $derived(pagination(variantProps))
  providePaginationStyles(() => styles)
</script>

<Pagination.Root
  bind:ref bind:page bind:pageSize
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
