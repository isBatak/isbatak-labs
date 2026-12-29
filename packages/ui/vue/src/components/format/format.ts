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

export interface FormatNumberProps extends Omit<Intl.NumberFormatOptions, "style"> {
  /** The `style` option of `Intl.NumberFormat`. */
  formatStyle?: Intl.NumberFormatOptions["style"] | undefined
  value: number
}

export interface FormatRelativeTimeProps extends Omit<Intl.RelativeTimeFormatOptions, "style"> {
  /**
   * The `style` option of `Intl.RelativeTimeFormat`.
   * @default "long"
   */
  formatStyle?: Intl.RelativeTimeFormatOptions["style"] | undefined
  value: Date
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

/**
 * Renders `value` as text for the locale. The other props are the formatter's options, in either case. The `flags` are
 * on when they have no value, like `use-grouping`.
 */
function defineFormat<Props extends { value: unknown }>(
  name: string,
  format: (value: Props["value"], locale: string, options: Omit<Props, "value">) => string | null,
  flags: (keyof Props)[] = [],
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: { value: { type: null, required: true } },
    setup(props, { attrs }) {
      const context = useLocaleContext()
      return () => {
        const options = Object.fromEntries(
          Object.entries(attrs).map(([key, value]) => {
            const option = camelize(key)
            return [option, value === "" && flags.includes(option as keyof Props) ? true : value]
          }),
        )
        return format(props.value, context.value.locale, options as Omit<Props, "value">)
      }
    },
  }) as unknown as Component<Props>
}

export const FormatByte = defineFormat<FormatByteProps>("FormatByte", formatBytes)
export const FormatNumber = defineFormat<FormatNumberProps>(
  "FormatNumber",
  (value, locale, { formatStyle, ...options }) => formatNumber(value, locale, { ...options, style: formatStyle }),
  ["useGrouping"],
)
export const FormatRelativeTime = defineFormat<FormatRelativeTimeProps>(
  "FormatRelativeTime",
  (value, locale, { formatStyle = "long", ...options }) =>
    formatRelativeTime(value, locale, { ...options, style: formatStyle }),
)
export const FormatTime = defineFormat<FormatTimeProps>("FormatTime", formatTime, ["withSeconds"])
