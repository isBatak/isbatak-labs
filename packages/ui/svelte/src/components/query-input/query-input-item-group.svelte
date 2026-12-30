<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputItemGroupProps = Omit<ComponentProps<typeof QueryInput.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: QueryInputItemGroupProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.ItemGroup bind:ref {id} {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
