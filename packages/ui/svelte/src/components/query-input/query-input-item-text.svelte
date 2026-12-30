<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputItemTextProps = ComponentProps<typeof QueryInput.ItemText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputItemTextProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
