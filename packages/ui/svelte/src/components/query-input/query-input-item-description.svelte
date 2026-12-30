<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputItemDescriptionProps = ComponentProps<typeof QueryInput.ItemDescription> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputItemDescriptionProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.ItemDescription bind:ref {...props} data-slot="itemDescription" class={[!unstyled && styles().itemDescription, className]} />
