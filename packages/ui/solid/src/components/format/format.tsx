import { useLocaleContext } from "@isbatak/ark-kit/solid"
import {
  formatBytes,
  type FormatBytesOptions,
  formatNumber,
  formatRelativeTime,
  formatTime,
  type FormatTimeOptions,
} from "@zag-js/utils/i18n"
import { omit } from "solid-js"

export interface FormatByteProps extends FormatBytesOptions {
  value: number
}

export function FormatByte(props: FormatByteProps) {
  const context = useLocaleContext()
  const options = omit(props, "value")
  return <>{formatBytes(props.value, context().locale, { ...options })}</>
}

export interface FormatNumberProps extends Omit<Intl.NumberFormatOptions, "style"> {
  /** The `style` option of `Intl.NumberFormat`. */
  formatStyle?: Intl.NumberFormatOptions["style"] | undefined
  value: number
}

export function FormatNumber(props: FormatNumberProps) {
  const context = useLocaleContext()
  const options = omit(props, "value", "formatStyle")
  return <>{formatNumber(props.value, context().locale, { ...options, style: props.formatStyle })}</>
}

export interface FormatRelativeTimeProps extends Omit<Intl.RelativeTimeFormatOptions, "style"> {
  /**
   * The `style` option of `Intl.RelativeTimeFormat`.
   * @default "long"
   */
  formatStyle?: Intl.RelativeTimeFormatOptions["style"] | undefined
  value: Date
}

export function FormatRelativeTime(props: FormatRelativeTimeProps) {
  const context = useLocaleContext()
  const options = omit(props, "value", "formatStyle")
  return <>{formatRelativeTime(props.value, context().locale, { ...options, style: props.formatStyle ?? "long" })}</>
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

export function FormatTime(props: FormatTimeProps) {
  const context = useLocaleContext()
  const options = omit(props, "value")
  return <>{formatTime(props.value, context().locale, { ...options })}</>
}
