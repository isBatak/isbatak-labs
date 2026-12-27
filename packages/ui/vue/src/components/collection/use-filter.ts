import { useLocaleContext } from "@isbatak/ark-kit/vue"
import { createFilter, type FilterOptions, type FilterReturn } from "@zag-js/utils/search"
import { computed, type MaybeRefOrGetter, toValue } from "vue"

export type UseFilterProps = FilterOptions
export type UseFilterReturn = FilterReturn

/** `contains`, `startsWith` and `endsWith` for the locale, such as to ignore case and accents. */
export function useFilter(props: MaybeRefOrGetter<UseFilterProps> = {}): UseFilterReturn {
  const context = useLocaleContext()
  const filter = computed(() => {
    const options = toValue(props)
    return createFilter({ ...options, locale: options.locale ?? context.value.locale })
  })
  return {
    contains: (...args) => filter.value.contains(...args),
    startsWith: (...args) => filter.value.startsWith(...args),
    prefixLength: (...args) => filter.value.prefixLength(...args),
    endsWith: (...args) => filter.value.endsWith(...args),
  }
}
