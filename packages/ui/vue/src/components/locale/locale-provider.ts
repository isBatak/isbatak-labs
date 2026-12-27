import { LocaleProvider as ArkLocaleProvider } from "@ark-ui/vue/locale"
import { LocaleProvider as KitLocaleProvider, type LocaleProviderProps } from "@isbatak/ark-kit/vue"
import { defineComponent, h } from "vue"

export type { LocaleProviderProps }

export const LocaleProvider = defineComponent({
  name: "LocaleProvider",
  props: { locale: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h(KitLocaleProvider, props, () => h(ArkLocaleProvider, props, slots))
  },
})
