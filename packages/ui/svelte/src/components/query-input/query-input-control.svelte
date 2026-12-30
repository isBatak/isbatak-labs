<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputControlProps = ComponentProps<typeof QueryInput.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputControlProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
