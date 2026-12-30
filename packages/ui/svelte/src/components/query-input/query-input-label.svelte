<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputLabelProps = ComponentProps<typeof QueryInput.Label> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputLabelProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
