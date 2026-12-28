import { type MaybeAccessor, useLocaleContext } from "@isbatak/ark-kit/solid"
import { createFilter, type FilterOptions, type FilterReturn } from "@zag-js/utils/search"
import { createMemo } from "solid-js"

export type UseFilterProps = FilterOptions
export type UseFilterReturn = FilterReturn

/** `contains`, `startsWith` and `endsWith` for the locale, such as to ignore case and accents. */
export function useFilter(props: MaybeAccessor<UseFilterProps> = {}): UseFilterReturn {
  const context = useLocaleContext()
  const filter = createMemo(() => {
    const options = typeof props === "function" ? props() : props
    return createFilter({ ...options, locale: options.locale ?? context().locale })
  })
  return {
    contains: (...args) => filter().contains(...args),
    startsWith: (...args) => filter().startsWith(...args),
    prefixLength: (...args) => filter().prefixLength(...args),
    endsWith: (...args) => filter().endsWith(...args),
  }
}
