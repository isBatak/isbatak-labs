import type { ComponentProps } from "svelte"
import { QueryInput } from "./query-input-parts"

export const QueryInputContext = QueryInput.Context
export type QueryInputContextProps = ComponentProps<typeof QueryInput.Context>

export const QueryInputItemContext = QueryInput.ItemContext
export type QueryInputItemContextProps = ComponentProps<typeof QueryInput.ItemContext>
export const useQueryInputItemContext = QueryInput.useItemContext

export const useQueryInput = QueryInput.useMachine
export const useQueryInputContext = QueryInput.useContext
export type UseQueryInputProps = Exclude<Parameters<typeof useQueryInput>[0], () => unknown>
export type UseQueryInputReturn = ReturnType<typeof useQueryInput>
