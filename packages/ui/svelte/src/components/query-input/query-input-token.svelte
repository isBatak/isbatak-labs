<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputTokenProps = ComponentProps<typeof QueryInput.Token> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputTokenProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Token bind:ref {...props} data-slot="token" class={[!unstyled && styles().token, className]} />
