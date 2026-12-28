import { highlightWord, type HighlightWordProps } from "@zag-js/utils/search"
import { mark } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"
import { For, omit, Show } from "solid-js"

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

function HighlightBase(props: HighlightBaseProps) {
  const rest = omit(props, "text", "query", "ignoreCase", "matchAll", "exactMatch")
  const chunks = () =>
    highlightWord({
      text: props.text,
      query: props.query,
      ignoreCase: props.ignoreCase,
      matchAll: props.matchAll,
      exactMatch: props.exactMatch,
    })
  return (
    <For each={chunks()} keyed={false}>
      {(chunk) => (
        <Show when={chunk().match} fallback={chunk().text}>
          <mark {...rest}>{chunk().text}</mark>
        </Show>
      )}
    </For>
  )
}

export const Highlight = styled(HighlightBase, mark)
export type HighlightProps = ComponentProps<typeof Highlight>
