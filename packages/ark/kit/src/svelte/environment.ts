import { isRTL } from "@zag-js/utils/i18n"
import { getContext, setContext, type Snippet } from "svelte"
import { component } from "./view.svelte.js"
import type { PartComponent } from "./types.js"

export interface LocaleContextValue {
  readonly locale: string
  readonly dir: "ltr" | "rtl"
}

const LocaleKey = Symbol("ark-kit locale")

const defaultLocale: LocaleContextValue = { locale: "en-US", dir: "ltr" }

export interface LocaleProviderProps {
  /** A BCP 47 locale, such as `ar-SA`. Sets the direction too. */
  locale: string
  children?: Snippet | undefined
}

export const LocaleProvider = component((props) => {
  setContext<LocaleContextValue>(LocaleKey, {
    get locale() {
      return props.locale
    },
    get dir() {
      return isRTL(props.locale) ? "rtl" : "ltr"
    },
  })
  return childrenOf(props)
}) as PartComponent<LocaleProviderProps>

/** The locale and direction around the component. Read its fields where you use them, so they follow a change. */
export const useLocaleContext = () => getContext<LocaleContextValue | undefined>(LocaleKey) ?? defaultLocale

export type RootNode = Node | ShadowRoot | Document

const EnvironmentKey = Symbol("ark-kit environment")

export interface EnvironmentProviderProps {
  /** The root the machines look their elements up in, such as a shadow root or an iframe's document. */
  value: RootNode | (() => RootNode)
  children?: Snippet | undefined
}

export const EnvironmentProvider = component((props) => {
  setContext(EnvironmentKey, () => (typeof props.value === "function" ? props.value() : props.value))
  return childrenOf(props)
}) as PartComponent<EnvironmentProviderProps>

export const useEnvironmentContext = () => getContext<(() => RootNode) | undefined>(EnvironmentKey)

const childrenOf = (props: { children?: Snippet }) => ({
  get children() {
    return props.children
  },
})
