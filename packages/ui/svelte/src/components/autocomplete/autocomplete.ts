import type { ComponentProps } from "svelte"
import { Autocomplete } from "./autocomplete-parts"

export const AutocompleteContext = Autocomplete.Context
export type AutocompleteContextProps = ComponentProps<typeof Autocomplete.Context>

export const AutocompleteItemContext = Autocomplete.ItemContext
export type AutocompleteItemContextProps = ComponentProps<typeof Autocomplete.ItemContext>
export const useAutocompleteItemContext = Autocomplete.useItemContext

export const useAutocomplete = Autocomplete.useMachine
export const useAutocompleteContext = Autocomplete.useContext
export type UseAutocompleteProps = Exclude<Parameters<typeof useAutocomplete>[0], () => unknown>
export type UseAutocompleteReturn = ReturnType<typeof useAutocomplete>
