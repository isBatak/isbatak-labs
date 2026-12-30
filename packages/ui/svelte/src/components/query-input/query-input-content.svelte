<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputContentProps = ComponentProps<typeof QueryInput.Content> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputContentProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
