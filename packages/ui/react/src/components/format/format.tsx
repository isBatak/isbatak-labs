"use client"

import { useLocaleContext } from "@isbatak/ark-kit/react"
import {
  formatBytes,
  type FormatBytesOptions,
  formatNumber,
  formatRelativeTime,
  formatTime,
  type FormatTimeOptions,
} from "@zag-js/utils/i18n"

export interface FormatByteProps extends FormatBytesOptions {
  value: number
}

export function FormatByte({ value, ...options }: FormatByteProps) {
  return formatBytes(value, useLocaleContext().locale, options)
}

export interface FormatNumberProps extends Omit<Intl.NumberFormatOptions, "style"> {
  /** The `style` option of `Intl.NumberFormat`. */
  formatStyle?: Intl.NumberFormatOptions["style"] | undefined
  value: number
}

export function FormatNumber({ value, formatStyle, ...options }: FormatNumberProps) {
  return formatNumber(value, useLocaleContext().locale, { ...options, style: formatStyle })
}

export interface FormatRelativeTimeProps extends Omit<Intl.RelativeTimeFormatOptions, "style"> {
  /**
   * The `style` option of `Intl.RelativeTimeFormat`.
   * @default "long"
   */
  formatStyle?: Intl.RelativeTimeFormatOptions["style"] | undefined
  value: Date
}

export function FormatRelativeTime({ value, formatStyle = "long", ...options }: FormatRelativeTimeProps) {
  return formatRelativeTime(value, useLocaleContext().locale, { ...options, style: formatStyle })
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

export function FormatTime({ value, ...options }: FormatTimeProps) {
  return formatTime(value, useLocaleContext().locale, options)
}
