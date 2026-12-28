import { ark } from "@isbatak/ark-kit/solid"
import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/pagination"
import type { ComponentProps } from "@solidjs/web"
import { For, omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { pagination } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon/icon"

const Pagination = createParts(
  machine,
  {
    root: "nav",
    item: "button",
    ellipsis: "div",
    previousTrigger: "button",
    nextTrigger: "button",
    firstTrigger: "button",
    lastTrigger: "button",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(pagination)

export const PaginationRoot = withProvider(Pagination.Root, "root")
export type PaginationRootProps = ComponentProps<typeof PaginationRoot>

export const PaginationRootProvider = withProvider(Pagination.RootProvider, "root")
export type PaginationRootProviderProps = ComponentProps<typeof PaginationRootProvider>

export const PaginationItem = withContext(Pagination.Item, "item")
export type PaginationItemProps = ComponentProps<typeof PaginationItem>

const StyledPaginationEllipsis = withContext(Pagination.Ellipsis, "ellipsis")
export type PaginationEllipsisProps = ComponentProps<typeof StyledPaginationEllipsis>

export function PaginationEllipsis(props: PaginationEllipsisProps) {
  const rest = omit(props, "children")
  return <StyledPaginationEllipsis {...rest}>{props.children ?? <Icon name="dots" />}</StyledPaginationEllipsis>
}

const StyledPaginationPrevTrigger = withContext(Pagination.PreviousTrigger, "prevTrigger")
export type PaginationPrevTriggerProps = ComponentProps<typeof StyledPaginationPrevTrigger>

export function PaginationPrevTrigger(props: PaginationPrevTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledPaginationPrevTrigger {...rest}>
      {props.children ?? <Icon name="chevron-left" />}
    </StyledPaginationPrevTrigger>
  )
}

const StyledPaginationNextTrigger = withContext(Pagination.NextTrigger, "nextTrigger")
export type PaginationNextTriggerProps = ComponentProps<typeof StyledPaginationNextTrigger>

export function PaginationNextTrigger(props: PaginationNextTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledPaginationNextTrigger {...rest}>
      {props.children ?? <Icon name="chevron-right" />}
    </StyledPaginationNextTrigger>
  )
}

const StyledPaginationFirstTrigger = withContext(Pagination.FirstTrigger, "firstTrigger")
export type PaginationFirstTriggerProps = ComponentProps<typeof StyledPaginationFirstTrigger>

export function PaginationFirstTrigger(props: PaginationFirstTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledPaginationFirstTrigger {...rest}>
      {props.children ?? <Icon name="chevrons-left" />}
    </StyledPaginationFirstTrigger>
  )
}

const StyledPaginationLastTrigger = withContext(Pagination.LastTrigger, "lastTrigger")
export type PaginationLastTriggerProps = ComponentProps<typeof StyledPaginationLastTrigger>

export function PaginationLastTrigger(props: PaginationLastTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledPaginationLastTrigger {...rest}>
      {props.children ?? <Icon name="chevrons-right" />}
    </StyledPaginationLastTrigger>
  )
}

export type PaginationItemsProps = Omit<PaginationItemProps, "type" | "value" | "children">

export function PaginationItems(props: PaginationItemsProps) {
  const { api: context } = usePaginationContext()!
  return (
    <For each={context().pages}>
      {(page, index) =>
        page.type === "page" ? (
          <PaginationItem {...props} type="page" value={page.value}>
            {page.value}
          </PaginationItem>
        ) : (
          <PaginationEllipsis index={index()} />
        )
      }
    </For>
  )
}

const StyledPaginationPageText = withContext(ark.span, "pageText")

export type PaginationPageTextFormat = "short" | "compact" | "long"

export type PaginationPageTextProps = ComponentProps<typeof StyledPaginationPageText> & {
  format?: PaginationPageTextFormat | undefined
}

export function PaginationPageText(props: PaginationPageTextProps) {
  const rest = omit(props, "format", "children")
  const { api: context } = usePaginationContext()!
  const text = () => {
    const { page, totalPages, pageRange, count } = context()
    const format = props.format ?? "compact"
    if (format === "short") return `${page} / ${totalPages}`
    if (format === "compact") return `${page} of ${totalPages}`
    return `${pageRange.start + 1} - ${Math.min(pageRange.end, count)} of ${count}`
  }
  return <StyledPaginationPageText {...rest}>{props.children ?? text()}</StyledPaginationPageText>
}

export const PaginationContext = Pagination.Context
export type PaginationContextProps = ComponentProps<typeof Pagination.Context>

export const usePagination = Pagination.useMachine
export const usePaginationContext = Pagination.useContext
export type UsePaginationProps = NonNullable<Parameters<typeof usePagination>[0]>
export type UsePaginationReturn = ReturnType<typeof usePagination>
