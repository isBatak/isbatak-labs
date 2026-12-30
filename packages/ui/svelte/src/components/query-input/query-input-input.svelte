<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputInputProps = ComponentProps<typeof QueryInput.Input> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputInputProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
