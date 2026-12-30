<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QueryInput } from "./query-input-parts"

  export type QueryInputHighlightProps = ComponentProps<typeof QueryInput.Highlight> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import QueryInputToken from "./query-input-token.svelte"
  import { useQueryInputStyles } from "./query-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: QueryInputHighlightProps = $props()
  const styles = useQueryInputStyles()
  const scope = QueryInput.useContext()!
</script>

<QueryInput.Highlight bind:ref {...props} data-slot="highlight" class={[!unstyled && styles().highlight, className]}>{#if children}{@render children()}{:else}{#each scope.api.tokens as token (token.start)}<QueryInputToken {token}>{token.value}</QueryInputToken>{/each}{/if}</QueryInput.Highlight>
