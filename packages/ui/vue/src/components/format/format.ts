import { useLocaleContext } from "@isbatak/ark-kit/vue"
import {
  formatBytes,
  type FormatBytesOptions,
  formatNumber,
  formatRelativeTime,
  formatTime,
  type FormatTimeOptions,
} from "@zag-js/utils/i18n"
import { camelize, type Component, defineComponent } from "vue"

export interface FormatByteProps extends FormatBytesOptions {
  value: number
}

export interface FormatNumberProps extends Intl.NumberFormatOptions {
  value: number
}

export interface FormatRelativeTimeProps extends Intl.RelativeTimeFormatOptions {
  value: Date
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

/** Renders `value` as text for the locale. The other props are the formatter's options, in either case. */
function defineFormat<Value, Options>(
  name: string,
  format: (value: Value, locale: string, options: Options) => string | null,
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: { value: { type: null, required: true } },
    setup(props, { attrs }) {
      const context = useLocaleContext()
      return () => {
        const options = Object.fromEntries(Object.entries(attrs).map(([key, value]) => [camelize(key), value]))
        return format(props.value, context.value.locale, options as Options)
      }
    },
  }) as unknown as Component<{ value: Value } & Options>
}

export const FormatByte = defineFormat<number, FormatBytesOptions>("FormatByte", formatBytes)
export const FormatNumber = defineFormat<number, Intl.NumberFormatOptions>("FormatNumber", formatNumber)
export const FormatRelativeTime = defineFormat<Date, Intl.RelativeTimeFormatOptions>(
  "FormatRelativeTime",
  formatRelativeTime,
)
export const FormatTime = defineFormat<string | Date, FormatTimeOptions>("FormatTime", formatTime)
