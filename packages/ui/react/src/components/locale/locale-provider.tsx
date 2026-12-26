"use client"

import { LocaleProvider as ArkLocaleProvider } from "@ark-ui/react/locale"
import { LocaleProvider as KitLocaleProvider, type LocaleProviderProps } from "@isbatak/ark-kit/react"

export type { LocaleProviderProps }

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return (
    <ArkLocaleProvider locale={locale}>
      <KitLocaleProvider locale={locale}>{children}</KitLocaleProvider>
    </ArkLocaleProvider>
  )
}
