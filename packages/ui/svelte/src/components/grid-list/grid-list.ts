import type { ComponentProps } from "svelte"
import { GridList } from "./grid-list-parts"

export const GridListContext = GridList.Context
export type GridListContextProps = ComponentProps<typeof GridList.Context>

export const GridListItemContext = GridList.ItemContext
export type GridListItemContextProps = ComponentProps<typeof GridList.ItemContext>
export const useGridListItemContext = GridList.useItemContext

export const useGridList = GridList.useMachine
export const useGridListContext = GridList.useContext
export type UseGridListProps = Exclude<Parameters<typeof useGridList>[0], () => unknown>
export type UseGridListReturn = ReturnType<typeof useGridList>
