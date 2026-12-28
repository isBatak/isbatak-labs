export {
  PaginationRoot,
  PaginationRootProvider,
  PaginationItem,
  PaginationItems,
  PaginationEllipsis,
  PaginationPrevTrigger,
  PaginationNextTrigger,
  PaginationFirstTrigger,
  PaginationLastTrigger,
  PaginationPageText,
  PaginationContext,
} from "./pagination"

export type {
  PaginationRootProps,
  PaginationRootProviderProps,
  PaginationItemProps,
  PaginationItemsProps,
  PaginationEllipsisProps,
  PaginationPrevTriggerProps,
  PaginationNextTriggerProps,
  PaginationFirstTriggerProps,
  PaginationLastTriggerProps,
  PaginationPageTextProps,
  PaginationContextProps,
  PaginationPageTextFormat,
} from "./pagination"

export { usePagination, usePaginationContext } from "./pagination"
export type { UsePaginationProps, UsePaginationReturn } from "./pagination"
export type {
  PageChangeDetails as PaginationPageChangeDetails,
  PageSizeChangeDetails as PaginationPageSizeChangeDetails,
} from "@zag-js/pagination"

export * as Pagination from "./namespace"
