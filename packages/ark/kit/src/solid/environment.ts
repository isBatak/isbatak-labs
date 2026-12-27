import type { JSX } from "@solidjs/web"
import { isRTL } from "@zag-js/utils/i18n"
import { type Accessor, createComponent, createContext, createMemo, useContext } from "solid-js"
import { access, type MaybeAccessor } from "./props"

export interface LocaleContextValue {
  locale: string
  dir: "ltr" | "rtl"
}

const LocaleContext = createContext<Accessor<LocaleContextValue>>(() => ({ locale: "en-US", dir: "ltr" }))

export interface LocaleProviderProps {
  /** A BCP 47 locale, such as `ar-SA`. Sets the direction too. */
  locale: string
  children?: JSX.Element
}

export function LocaleProvider(props: LocaleProviderProps) {
  const value = createMemo<LocaleContextValue>(() => ({
    locale: props.locale,
    dir: isRTL(props.locale) ? "rtl" : "ltr",
  }))
  return createComponent(LocaleContext, {
    value,
    get children() {
      return props.children
    },
  }) as JSX.Element
}

export const useLocaleContext = () => useContext(LocaleContext)

export type RootNode = Node | ShadowRoot | Document

const EnvironmentContext = createContext<(() => RootNode) | null>(null)

export interface EnvironmentProviderProps {
  /** The root the machines look their elements up in, such as a shadow root or an iframe's document. */
  value: MaybeAccessor<RootNode>
  children?: JSX.Element
}

export function EnvironmentProvider(props: EnvironmentProviderProps) {
  return createComponent(EnvironmentContext, {
    value: () => access(props.value),
    get children() {
      return props.children
    },
  }) as JSX.Element
}

export const useEnvironmentContext = () => useContext(EnvironmentContext) ?? undefined
