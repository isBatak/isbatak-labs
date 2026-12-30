import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/query-input"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { queryInput } from "@isbatak/panda-ds/recipes"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"
import { Icon } from "../icon"

const QueryInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    token: { tag: "span", props: ["token"] },
    highlight: "div",
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemDescription: { tag: "span", from: "item", props: [] },
    empty: "div",
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, input: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"] }),
  ],
)

const { withProvider, withContext } = createSlotRecipeContext(queryInput)

export const QueryInputRoot = withProvider(QueryInput.Root, "root")
export type QueryInputRootProps = ComponentProps<typeof QueryInputRoot>

export const QueryInputRootProvider = withProvider(QueryInput.RootProvider, "root")
export type QueryInputRootProviderProps = ComponentProps<typeof QueryInputRootProvider>

export const QueryInputLabel = withContext(QueryInput.Label, "label")
export type QueryInputLabelProps = ComponentProps<typeof QueryInputLabel>

export const QueryInputControl = withContext(QueryInput.Control, "control")
export type QueryInputControlProps = ComponentProps<typeof QueryInputControl>

export const QueryInputInput = withContext(QueryInput.Input, "input")
export type QueryInputInputProps = ComponentProps<typeof QueryInputInput>

export const QueryInputToken = withContext(QueryInput.Token, "token")
export type QueryInputTokenProps = ComponentProps<typeof QueryInputToken>

const HighlightedTokens = defineComponent({
  name: "QueryInputHighlightedTokens",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = QueryInput.useContext()!
    return () =>
      h(
        QueryInput.Highlight as Component,
        attrs,
        () =>
          slots.default?.() ??
          api.value.tokens.map((token) =>
            h(QueryInputToken as Component, { key: token.start, token }, () => token.value),
          ),
      )
  },
}) as unknown as typeof QueryInput.Highlight

export const QueryInputHighlight = withContext(HighlightedTokens, "highlight")
export type QueryInputHighlightProps = ComponentProps<typeof QueryInputHighlight>

const StyledQueryInputClearTrigger = withContext(QueryInput.ClearTrigger, "clearTrigger")
export type QueryInputClearTriggerProps = ComponentProps<typeof StyledQueryInputClearTrigger>

export const QueryInputClearTrigger = defineComponent({
  name: "QueryInputClearTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledQueryInputClearTrigger as Component, attrs, () => slots.default?.() ?? h(Icon, { name: "close" }))
  },
}) as unknown as typeof StyledQueryInputClearTrigger

export const QueryInputPositioner = withContext(QueryInput.Positioner, "positioner")
export type QueryInputPositionerProps = ComponentProps<typeof QueryInputPositioner>

export const QueryInputContent = withContext(QueryInput.Content, "content")
export type QueryInputContentProps = ComponentProps<typeof QueryInputContent>

export const QueryInputList = withContext(QueryInput.List, "list")
export type QueryInputListProps = ComponentProps<typeof QueryInputList>

export const QueryInputItemGroup = withContext(
  withGeneratedId(QueryInput.ItemGroup, "QueryInputItemGroupBase"),
  "itemGroup",
)
export type QueryInputItemGroupProps = ComponentProps<typeof QueryInputItemGroup>

export const QueryInputItemGroupLabel = withContext(QueryInput.ItemGroupLabel, "itemGroupLabel")
export type QueryInputItemGroupLabelProps = ComponentProps<typeof QueryInputItemGroupLabel>

export const QueryInputItem = withContext(QueryInput.Item, "item")
export type QueryInputItemProps = ComponentProps<typeof QueryInputItem>

export const QueryInputItemText = withContext(QueryInput.ItemText, "itemText")
export type QueryInputItemTextProps = ComponentProps<typeof QueryInputItemText>

export const QueryInputItemDescription = withContext(QueryInput.ItemDescription, "itemDescription")
export type QueryInputItemDescriptionProps = ComponentProps<typeof QueryInputItemDescription>

export const QueryInputEmpty = withContext(QueryInput.Empty, "empty")
export type QueryInputEmptyProps = ComponentProps<typeof QueryInputEmpty>

export const QueryInputContext = QueryInput.Context
export type QueryInputContextProps = ComponentProps<typeof QueryInputContext>

export const QueryInputItemContext = QueryInput.ItemContext
export type QueryInputItemContextProps = ComponentProps<typeof QueryInputItemContext>

export const useQueryInput = QueryInput.useMachine
export const useQueryInputContext = QueryInput.useContext
export const useQueryInputItemContext = QueryInput.useItemContext
export type UseQueryInputProps = NonNullable<Parameters<typeof useQueryInput>[0]>
export type UseQueryInputReturn = ReturnType<typeof useQueryInput>
