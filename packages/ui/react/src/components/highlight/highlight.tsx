import { highlightWord, type HighlightWordProps } from "@zag-js/utils/search"
import type { ComponentProps } from "react"
import { styled } from "@isbatak/panda-ds/jsx"
import { mark } from "@isbatak/panda-ds/recipes"

interface HighlightBaseProps extends Omit<ComponentProps<"mark">, "children"> {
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
}

function HighlightBase({ text, query, ignoreCase, matchAll, exactMatch, ...props }: HighlightBaseProps) {
  return highlightWord({ text, query, ignoreCase, matchAll, exactMatch }).map((chunk, index) =>
    chunk.match ? (
      <mark key={index} {...props}>
        {chunk.text}
      </mark>
    ) : (
      chunk.text
    ),
  )
}

export const Highlight = styled(HighlightBase, mark)
export type HighlightProps = ComponentProps<typeof Highlight>
