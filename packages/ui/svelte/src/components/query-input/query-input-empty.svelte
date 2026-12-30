<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputEmptyProps = ComponentProps<typeof QueryInput.Empty> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputEmptyProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Empty bind:ref {...props} data-slot="empty" class={[!unstyled && styles().empty, className]} />
