<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputClearTriggerProps = ComponentProps<typeof QueryInput.ClearTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: QueryInputClearTriggerProps = $props()
  const styles = useQueryInputStyles()
</script>

<QueryInput.ClearTrigger bind:ref {...props} data-slot="clearTrigger" class={[!unstyled && styles().clearTrigger, className]}>{#if children}{@render children()}{:else}<Icon name="close" />{/if}</QueryInput.ClearTrigger>
