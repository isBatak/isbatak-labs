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
import { type FormatOptionProps, toFormatOptions } from "./options"

export interface FormatByteProps extends FormatBytesOptions {
  value: number
}

export function FormatByte(props: FormatByteProps) {
  const context = useLocaleContext()
  const options = omit(props, "value")
  return <>{formatBytes(props.value, context().locale, { ...options })}</>
}

export interface FormatNumberProps extends FormatOptionProps<Intl.NumberFormatOptions> {
  value: number
}

export function FormatNumber(props: FormatNumberProps) {
  const context = useLocaleContext()
  const options = omit(props, "value")
  return <>{formatNumber(props.value, context().locale, toFormatOptions<Intl.NumberFormatOptions>(options))}</>
}

export interface FormatRelativeTimeProps extends FormatOptionProps<Intl.RelativeTimeFormatOptions> {
  value: Date
}

export function FormatRelativeTime(props: FormatRelativeTimeProps) {
  const context = useLocaleContext()
  const options = omit(props, "value")
  return (
    <>{formatRelativeTime(props.value, context().locale, toFormatOptions<Intl.RelativeTimeFormatOptions>(options))}</>
  )
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

export function FormatTime(props: FormatTimeProps) {
  const context = useLocaleContext()
  const options = omit(props, "value")
  return <>{formatTime(props.value, context().locale, { ...options })}</>
}
