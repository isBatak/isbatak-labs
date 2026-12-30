<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputItemProps = ComponentProps<typeof QueryInput.Item> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputItemProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
