export { TocRoot, TocTitle, TocList, TocItem, TocLink, TocIndicator, TocTrack, TocContext } from "./toc"

export type {
  TocRootProps,
  TocTitleProps,
  TocListProps,
  TocItemProps,
  TocLinkProps,
  TocIndicatorProps,
  TocTrackProps,
  TocContextProps,
} from "./toc"

export { useToc, useTocContext } from "./toc"
export type { UseTocProps, UseTocReturn } from "./toc"
export type { ActiveChangeDetails as TocActiveChangeDetails, TocItem as TocItemData } from "@zag-js/toc"

export * as Toc from "./namespace"
