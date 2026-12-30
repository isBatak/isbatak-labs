<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputPositionerProps = ComponentProps<typeof QueryInput.Positioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QueryInputPositionerProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
