<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputListProps = ComponentProps<typeof QueryInput.List> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputListProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.List bind:ref {...props} data-slot="list" class={[!unstyled && styles().list, className]} />
