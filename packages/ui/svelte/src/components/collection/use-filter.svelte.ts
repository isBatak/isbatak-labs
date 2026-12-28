import { type MaybeGetter, useLocaleContext } from "@isbatak/ark-kit/svelte"
import { createFilter, type FilterOptions, type FilterReturn } from "@zag-js/utils/search"

export type UseFilterProps = FilterOptions
export type UseFilterReturn = FilterReturn

/** `contains`, `startsWith` and `endsWith` for the locale, such as to ignore case and accents. */
export function useFilter(props: MaybeGetter<UseFilterProps> = {}): UseFilterReturn {
  const context = useLocaleContext()
  const options = $derived(typeof props === "function" ? props() : props)
  const filter = $derived(createFilter({ ...options, locale: options.locale ?? context.locale }))
  return {
    contains: (...args) => filter.contains(...args),
    startsWith: (...args) => filter.startsWith(...args),
    prefixLength: (...args) => filter.prefixLength(...args),
    endsWith: (...args) => filter.endsWith(...args),
  }
}
