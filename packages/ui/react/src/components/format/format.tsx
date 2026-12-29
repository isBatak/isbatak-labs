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
import { type FormatOptionProps, toFormatOptions } from "./options"

export interface FormatByteProps extends FormatBytesOptions {
  value: number
}

export function FormatByte({ value, ...options }: FormatByteProps) {
  return formatBytes(value, useLocaleContext().locale, options)
}

export interface FormatNumberProps extends FormatOptionProps<Intl.NumberFormatOptions> {
  value: number
}

export function FormatNumber({ value, ...options }: FormatNumberProps) {
  return formatNumber(value, useLocaleContext().locale, toFormatOptions<Intl.NumberFormatOptions>(options))
}

export interface FormatRelativeTimeProps extends FormatOptionProps<Intl.RelativeTimeFormatOptions> {
  value: Date
}

export function FormatRelativeTime({ value, ...options }: FormatRelativeTimeProps) {
  return formatRelativeTime(value, useLocaleContext().locale, toFormatOptions<Intl.RelativeTimeFormatOptions>(options))
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

export function FormatTime({ value, ...options }: FormatTimeProps) {
  return formatTime(value, useLocaleContext().locale, options)
}
