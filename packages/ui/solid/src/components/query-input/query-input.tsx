import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/solid"
import type { CollectionItem } from "@zag-js/collection"
import * as machine from "@zag-js/query-input"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createUniqueId, For, omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { queryInput } from "@isbatak/panda-ds/recipes"

import { labelFromGroup, type WithCollectionProps } from "../collection/collection-types"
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

const StyledQueryInputRoot = withProvider(QueryInput.Root, "root")

export type QueryInputRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
  ComponentProps<typeof StyledQueryInputRoot>,
  machine.Props<T>
>

export const QueryInputRoot = StyledQueryInputRoot as <T extends CollectionItem>(
  props: QueryInputRootProps<T>,
) => JSX.Element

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

function HighlightedTokens(props: ComponentProps<typeof QueryInput.Highlight>) {
  const { api } = QueryInput.useContext()!
  const rest = omit(props, "children")
  return (
    <QueryInput.Highlight {...rest}>
      {props.children ?? (
        <For keyed={false} each={api().tokens}>
          {(token) => <QueryInputToken token={token()}>{token().value}</QueryInputToken>}
        </For>
      )}
    </QueryInput.Highlight>
  )
}

export const QueryInputHighlight = withContext(HighlightedTokens, "highlight")
export type QueryInputHighlightProps = ComponentProps<typeof QueryInputHighlight>

const StyledQueryInputClearTrigger = withContext(QueryInput.ClearTrigger, "clearTrigger")
export type QueryInputClearTriggerProps = ComponentProps<typeof StyledQueryInputClearTrigger>

export function QueryInputClearTrigger(props: QueryInputClearTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledQueryInputClearTrigger {...rest}>{props.children ?? <Icon name="close" />}</StyledQueryInputClearTrigger>
  )
}

export const QueryInputPositioner = withContext(QueryInput.Positioner, "positioner")
export type QueryInputPositionerProps = ComponentProps<typeof QueryInputPositioner>

export const QueryInputContent = withContext(QueryInput.Content, "content")
export type QueryInputContentProps = ComponentProps<typeof QueryInputContent>

export const QueryInputList = withContext(QueryInput.List, "list")
export type QueryInputListProps = ComponentProps<typeof QueryInputList>

type QueryInputItemGroupBaseProps = Omit<ComponentProps<typeof QueryInput.ItemGroup>, "id"> & {
  id?: string | undefined
}

function QueryInputItemGroupBase(props: QueryInputItemGroupBaseProps) {
  const id = createUniqueId()
  return <QueryInput.ItemGroup {...props} id={props.id ?? id} />
}

export const QueryInputItemGroup = withContext(QueryInputItemGroupBase, "itemGroup")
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
