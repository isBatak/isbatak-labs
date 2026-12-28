import { mark } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/vue-ui/jsx"
import { highlightWord, type HighlightWordProps } from "@zag-js/utils/search"
import { type Component, defineComponent, h, type HTMLAttributes } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

interface HighlightBaseProps extends HTMLAttributes {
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

const HighlightBase = defineComponent({
  name: "Highlight",
  inheritAttrs: false,
  props: {
    text: { type: String, required: true },
    query: { type: [String, Array], required: true },
    ignoreCase: { type: Boolean, default: undefined },
    matchAll: { type: Boolean, default: undefined },
    exactMatch: { type: Boolean, default: undefined },
  },
  setup(props, { attrs }) {
    return () =>
      highlightWord(props as HighlightWordProps).map(({ text, match }, index) =>
        match ? h("mark", { key: index, ...attrs }, text) : text,
      )
  },
}) as unknown as Component<HighlightBaseProps>

export const Highlight = styled(HighlightBase, mark)
export type HighlightProps = ComponentProps<typeof Highlight>
