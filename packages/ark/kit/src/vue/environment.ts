import { isRTL } from "@zag-js/utils/i18n"
import {
  computed,
  type ComputedRef,
  defineComponent,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  type PropType,
  provide,
  toValue,
} from "vue"

export interface LocaleContextValue {
  locale: string
  dir: "ltr" | "rtl"
}

const LocaleKey: InjectionKey<ComputedRef<LocaleContextValue>> = Symbol("ark-kit locale")

const defaultLocale = computed<LocaleContextValue>(() => ({ locale: "en-US", dir: "ltr" }))

export interface LocaleProviderProps {
  /** A BCP 47 locale, such as `ar-SA`. Sets the direction too. */
  locale: string
}

export const LocaleProvider = defineComponent({
  name: "LocaleProvider",
  props: { locale: { type: String, required: true } },
  setup(props, { slots }) {
    provide(
      LocaleKey,
      computed(() => ({ locale: props.locale, dir: isRTL(props.locale) ? "rtl" : "ltr" })),
    )
    return () => slots.default?.()
  },
})

export const useLocaleContext = () => inject(LocaleKey, defaultLocale)

export type RootNode = Node | ShadowRoot | Document

const EnvironmentKey: InjectionKey<() => RootNode> = Symbol("ark-kit environment")

export interface EnvironmentProviderProps {
  /** The root the machines look their elements up in, such as a shadow root or an iframe's document. */
  value: MaybeRefOrGetter<RootNode>
}

export const EnvironmentProvider = defineComponent({
  name: "EnvironmentProvider",
  props: { value: { type: [Object, Function] as PropType<MaybeRefOrGetter<RootNode>>, required: true } },
  setup(props, { slots }) {
    provide(EnvironmentKey, () => toValue(props.value))
    return () => slots.default?.()
  },
})

export const useEnvironmentContext = () => inject(EnvironmentKey, undefined)
