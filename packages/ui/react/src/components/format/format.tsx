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

export interface FormatNumberProps extends Intl.NumberFormatOptions {
  value: number
}

export function FormatNumber({ value, ...options }: FormatNumberProps) {
  return formatNumber(value, useLocaleContext().locale, options)
}

export interface FormatRelativeTimeProps extends Intl.RelativeTimeFormatOptions {
  value: Date
}

export function FormatRelativeTime({ value, ...options }: FormatRelativeTimeProps) {
  return formatRelativeTime(value, useLocaleContext().locale, options)
}

export interface FormatTimeProps extends FormatTimeOptions {
  value: string | Date
}

export function FormatTime({ value, ...options }: FormatTimeProps) {
  return formatTime(value, useLocaleContext().locale, options)
}
