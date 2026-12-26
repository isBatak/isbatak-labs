import { isRTL } from "@zag-js/utils/i18n"
import { createContext, type ReactNode, useContext, useMemo } from "react"

export interface LocaleContextValue {
  locale: string
  dir: "ltr" | "rtl"
}

const LocaleContext = createContext<LocaleContextValue>({ locale: "en-US", dir: "ltr" })

export interface LocaleProviderProps {
  /** A BCP 47 locale, such as `ar-SA`. Sets the direction too. */
  locale: string
  children?: ReactNode
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  const value = useMemo<LocaleContextValue>(() => ({ locale, dir: isRTL(locale) ? "rtl" : "ltr" }), [locale])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export const useLocaleContext = () => useContext(LocaleContext)

export type RootNode = Node | ShadowRoot | Document

const EnvironmentContext = createContext<(() => RootNode) | undefined>(undefined)

export interface EnvironmentProviderProps {
  /** The root the machines look their elements up in, such as a shadow root or an iframe's document. */
  value: RootNode | (() => RootNode)
  children?: ReactNode
}

export function EnvironmentProvider({ value, children }: EnvironmentProviderProps) {
  const getRootNode = useMemo(() => (typeof value === "function" ? value : () => value), [value])
  return <EnvironmentContext.Provider value={getRootNode}>{children}</EnvironmentContext.Provider>
}

export const useEnvironmentContext = () => useContext(EnvironmentContext)
