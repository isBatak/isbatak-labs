"use client"

import { useLocaleContext } from "@isbatak/ark-kit/react"
import { createFilter, type FilterOptions, type FilterReturn } from "@zag-js/utils/search"
import { useMemo } from "react"

export type UseFilterProps = FilterOptions
export type UseFilterReturn = FilterReturn

/** `contains`, `startsWith` and `endsWith` for the locale, such as to ignore case and accents. */
export function useFilter({ locale, ...options }: UseFilterProps = {}): UseFilterReturn {
  const context = useLocaleContext()
  const key = JSON.stringify({ ...options, locale: locale ?? context.locale })
  return useMemo(() => createFilter(JSON.parse(key)), [key])
}
