<script module lang="ts">
  import type { MarkVariantProps } from "@isbatak/panda-ds/recipes"
  import type { HighlightWordProps } from "@zag-js/utils/search"
  import type { HTMLAttributes } from "svelte/elements"

  export type HighlightProps = Omit<HTMLAttributes<HTMLElement>, "children"> &
    MarkVariantProps & {
      /** The text to search in. */
      text: string
      /** What to highlight. */
      query: HighlightWordProps["query"]
      /** Whether the match ignores case. */
      ignoreCase?: boolean | undefined
      /** Whether to highlight every match instead of the first one. */
      matchAll?: boolean | undefined
      /** Whether to match whole words only. */
      exactMatch?: boolean | undefined
      unstyled?: boolean | undefined
    }
</script>

<script lang="ts">
  import { mark } from "@isbatak/panda-ds/recipes"
  import { highlightWord } from "@zag-js/utils/search"
  import { attachments } from "../../utils/attachments"

  let {
    text,
    query,
    ignoreCase,
    matchAll,
    exactMatch,
    unstyled,
    class: className,
    ...props
  }: HighlightProps = $props()
  const [variantProps, rest] = $derived(mark.splitVariantProps(props))
  const chunks = $derived(highlightWord({ text, query, ignoreCase, matchAll, exactMatch } as HighlightWordProps))
</script>

{#each chunks as chunk, index (index)}{#if chunk.match}<mark
      {...rest}
      {...attachments(props)}
      class={[!unstyled && mark(variantProps), className]}>{chunk.text}</mark
    >{:else}{chunk.text}{/if}{/each}
